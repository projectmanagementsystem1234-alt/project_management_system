import { randomBytes } from 'node:crypto';
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import AuditLog from '../models/AuditLog.js';
import Department from '../models/Department.js';
import Notification from '../models/Notification.js';
import Project from '../models/Project.js';
import Role from '../models/Role.js';
import Setting from '../models/Setting.js';
import Task from '../models/Task.js';
import User from '../models/User.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth, requireAdmin);
const asyncRoute = handler => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
const cleanUser = user => ({ id: user.id, employeeId: user.employeeId || '', name: user.name, email: user.email, phone: user.phone || '', profilePhoto: user.profilePhoto || '', role: user.role, title: user.title || '', active: user.active, employmentStatus: user.active ? (user.employmentStatus || 'active') : (user.employmentStatus === 'inactive' ? 'inactive' : 'deactivated'), departmentId: user.department?._id || user.department || null, department: user.department?.name || '', reportingManagerId: user.reportingManager?._id || user.reportingManager || null, reportingManagerName: user.reportingManager?.name || '', joiningDate: user.joiningDate || null, createdAt: user.createdAt });

router.get('/dashboard', asyncRoute(async (_req, res) => {
  const now = new Date();
  const startOfTodayUtc = new Date(`${now.toISOString().slice(0, 10)}T00:00:00.000Z`);
  const employeeFilter = { role: 'employee' };
  const [totalEmployees, activeEmployees, inactiveEmployees, totalDepartments, totalProjects, projectGroups, taskGroups, overdueTasks, employees, activities, deadlines] = await Promise.all([
    User.countDocuments(employeeFilter),
    User.countDocuments({ ...employeeFilter, $or: [{ employmentStatus: 'active' }, { employmentStatus: { $exists: false }, active: true }] }),
    User.countDocuments({ ...employeeFilter, employmentStatus: 'inactive' }),
    Department.countDocuments(),
    Project.countDocuments(),
    Project.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Task.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Task.countDocuments({ dueDate: { $lt: startOfTodayUtc }, status: { $nin: ['done', 'completed'] } }),
    User.find(employeeFilter).select('name employeeId department').populate('department', 'name').sort({ name: 1 }),
    Notification.find().sort({ createdAt: -1 }).limit(6).lean(),
    Project.find({ dueDate: { $gte: now }, status: { $ne: 'completed' } }).select('title code status dueDate').sort({ dueDate: 1 }).limit(6).lean(),
  ]);
  const projects = Object.fromEntries(projectGroups.map(group => [group._id, group.count]));
  const tasks = Object.fromEntries(taskGroups.map(group => [group._id, group.count]));
  const employeeIds = employees.map(employee => employee._id);
  const taskPerformance = employeeIds.length ? await Task.aggregate([
    { $match: { assignee: { $in: employeeIds } } },
    { $group: { _id: '$assignee', assigned: { $sum: 1 }, completed: { $sum: { $cond: [{ $in: ['$status', ['done', 'completed']] }, 1, 0] } } } },
  ]) : [];
  const performanceByEmployee = new Map(taskPerformance.map(item => [String(item._id), item]));
  const employeePerformance = employees.map(employee => {
    const stats = performanceByEmployee.get(String(employee._id)) || { assigned: 0, completed: 0 };
    return { id: String(employee._id), employeeId: employee.employeeId || '', name: employee.name, department: employee.department?.name || 'Unassigned', assigned: stats.assigned, completed: stats.completed, productivity: stats.assigned ? Math.round(stats.completed / stats.assigned * 100) : 0 };
  }).filter(employee => employee.assigned > 0).sort((a, b) => b.productivity - a.productivity || b.completed - a.completed).slice(0, 6);
  const departments = new Map();
  for (const employee of employees) {
    const key = employee.department?._id ? String(employee.department._id) : 'unassigned';
    const name = employee.department?.name || 'Unassigned';
    const stats = performanceByEmployee.get(String(employee._id)) || { assigned: 0, completed: 0 };
    const group = departments.get(key) || { name, employees: 0, assigned: 0, completed: 0 };
    group.employees += 1; group.assigned += stats.assigned; group.completed += stats.completed;
    departments.set(key, group);
  }
  res.json({
    employees: { total: totalEmployees, active: activeEmployees, inactive: inactiveEmployees },
    departments: { total: totalDepartments, performance: [...departments.values()].map(group => ({ ...group, productivity: group.assigned ? Math.round(group.completed / group.assigned * 100) : 0 })).sort((a, b) => b.productivity - a.productivity) },
    projects: { total: totalProjects, planning: projects.planning || 0, ongoing: (projects['in-progress'] || 0) + (projects['on-track'] || 0), completed: projects.completed || 0 },
    tasks: { pending: (tasks.todo || 0) + (tasks.blocked || 0), inProgress: tasks['in-progress'] || 0, completed: (tasks.done || 0) + (tasks.completed || 0), overdue: overdueTasks },
    employeePerformance,
    recentActivities: activities.map(activity => ({ id: String(activity._id), title: activity.title, message: activity.message, createdAt: activity.createdAt })),
    upcomingDeadlines: deadlines.map(project => ({ id: String(project._id), title: project.title, code: project.code, status: project.status, dueDate: project.dueDate })),
  });
}));

router.get('/employees', asyncRoute(async (_req, res) => {
  const employees = await User.find({ role: { $ne: 'admin' } }).populate('department', 'name').populate('reportingManager', 'name').sort({ createdAt: -1 });
  res.json({ employees: employees.map(employee => ({ ...cleanUser(employee), active: employee.active !== false && !['inactive', 'deactivated'].includes(employee.employmentStatus) })) });
}));
router.post('/employees', asyncRoute(async (req, res) => {
  const { employeeId, name, email, phone = '', profilePhoto = '', title = '', departmentId = null, role = 'employee', reportingManagerId = null, joiningDate = null, employmentStatus = 'active' } = req.body;
  if (!name?.trim() || !email?.trim()) return res.status(400).json({ message: 'Name and email are required.' });
  if (!employeeId?.trim()) return res.status(400).json({ message: 'Employee ID is required.' });
  if (!['active', 'inactive', 'deactivated'].includes(employmentStatus)) return res.status(400).json({ message: 'Choose a valid employment status.' });
  const normalizedEmail = email.trim().toLowerCase();
  if (await User.exists({ email: normalizedEmail })) return res.status(409).json({ message: 'This email address already belongs to an account. Use a different email address for this employee.' });
  if (await User.exists({ employeeId: employeeId.trim() })) return res.status(409).json({ message: 'This employee ID is already assigned. Enter a different employee ID.' });
  const passwordHash = await bcrypt.hash(randomBytes(32).toString('hex'), 12);
  const employee = await User.create({ employeeId: employeeId.trim(), name: name.trim(), email: normalizedEmail, phone, profilePhoto, passwordHash, role, title, department: departmentId || null, reportingManager: reportingManagerId || null, joiningDate: joiningDate || null, employmentStatus, active: employmentStatus === 'active', mustChangePassword: true });
  await employee.populate([{ path: 'department', select: 'name' }, { path: 'reportingManager', select: 'name' }]);
  res.status(201).json({ employee: cleanUser(employee), message: 'Employee created. They can request a password reset to set their password.' });
}));
router.put('/employees/:id', asyncRoute(async (req, res) => {
  const { employeeId, name, email, phone = '', profilePhoto = '', title = '', departmentId = null, role = 'employee', reportingManagerId = null, joiningDate = null, employmentStatus = 'active' } = req.body;
  if (!['active', 'inactive', 'deactivated'].includes(employmentStatus)) return res.status(400).json({ message: 'Choose a valid employment status.' });
  const normalizedEmail = email?.trim().toLowerCase();
  if (normalizedEmail && await User.exists({ email: normalizedEmail, _id: { $ne: req.params.id } })) return res.status(409).json({ message: 'This email address already belongs to another account.' });
  if (employeeId?.trim() && await User.exists({ employeeId: employeeId.trim(), _id: { $ne: req.params.id } })) return res.status(409).json({ message: 'This employee ID is already assigned to another employee.' });
  const employee = await User.findByIdAndUpdate(req.params.id, { $set: { employeeId: employeeId?.trim(), name, email: normalizedEmail, phone, profilePhoto, title, department: departmentId || null, role, reportingManager: reportingManagerId || null, joiningDate: joiningDate || null, employmentStatus, active: employmentStatus === 'active' } }, { new: true, runValidators: true }).populate('department', 'name').populate('reportingManager', 'name');
  if (!employee) return res.status(404).json({ message: 'Employee not found.' });
  res.json({ employee: cleanUser(employee) });
}));
router.patch('/employees/:id', asyncRoute(async (req, res) => {
  const updates = {};
  if (req.body.role !== undefined) {
    const role = String(req.body.role || '').trim().toLowerCase();
    if (!role) return res.status(400).json({ message: 'Choose a role.' });
    if (!await Role.exists({ name: role })) return res.status(400).json({ message: 'Choose an existing role.' });
    updates.role = role;
  }
  if (req.body.employmentStatus !== undefined || req.body.active !== undefined) {
    const employmentStatus = req.body.employmentStatus || (req.body.active ? 'active' : 'deactivated');
    if (!['active', 'inactive', 'deactivated'].includes(employmentStatus)) return res.status(400).json({ message: 'Choose a valid employment status.' });
    updates.active = employmentStatus === 'active'; updates.employmentStatus = employmentStatus;
  }
  if (!Object.keys(updates).length) return res.status(400).json({ message: 'No employee changes were provided.' });
  const employee = await User.findByIdAndUpdate(req.params.id, { $set: updates }, { new: true, runValidators: true }).populate('department', 'name').populate('reportingManager', 'name');
  if (!employee) return res.status(404).json({ message: 'Employee not found.' });
  res.json({ employee: cleanUser(employee) });
}));

router.get('/departments', asyncRoute(async (_req, res) => {
  const [departments, employees] = await Promise.all([
    Department.find().populate('teamLead', 'name employeeId email').sort({ name: 1 }),
    User.find({ role: { $ne: 'admin' } }).select('department'),
  ]);
  const memberCounts = new Map();
  for (const employee of employees) if (employee.department) memberCounts.set(String(employee.department), (memberCounts.get(String(employee.department)) || 0) + 1);
  res.json({ departments: departments.map(department => ({ id: department.id, name: department.name, description: department.description || '', teamLeadId: department.teamLead?.id || '', teamLeadName: department.teamLead?.name || '', employeeCount: memberCounts.get(String(department._id)) || 0, active: department.active !== false, status: department.active === false ? 'deactivated' : 'active', createdAt: department.createdAt })) });
}));
router.get('/department-people', asyncRoute(async (_req, res) => {
  const people = await User.find({ active: true }).select('name employeeId role email').sort({ name: 1 });
  res.json({ people: people.map(person => ({ id: person.id, name: person.name, employeeId: person.employeeId || '', role: person.role, emailUser: person.email?.split('@')[0] || '' })) });
}));
router.post('/departments', asyncRoute(async (req, res) => {
  if (!req.body.name?.trim()) return res.status(400).json({ message: 'Department name is required.' });
  const department = await Department.create({ name: req.body.name.trim(), description: req.body.description || '', teamLead: req.body.teamLeadId || null, active: req.body.status !== 'deactivated' });
  if (Array.isArray(req.body.employeeIds) && req.body.employeeIds.length) await User.updateMany({ _id: { $in: req.body.employeeIds }, role: { $ne: 'admin' } }, { $set: { department: department._id } });
  const populated = await Department.findById(department.id).populate('teamLead', 'name');
  res.status(201).json({ department: { id: populated.id, name: populated.name, description: populated.description, teamLeadId: populated.teamLead?.id || '', teamLeadName: populated.teamLead?.name || '', employeeCount: req.body.employeeIds?.length || 0, active: populated.active, status: populated.active ? 'active' : 'deactivated', createdAt: populated.createdAt } });
}));
router.put('/departments/:id', asyncRoute(async (req, res) => {
  const department = await Department.findByIdAndUpdate(req.params.id, { $set: { name: req.body.name, description: req.body.description || '', teamLead: req.body.teamLeadId || null, active: req.body.status !== 'deactivated' } }, { new: true, runValidators: true }).populate('teamLead', 'name');
  if (!department) return res.status(404).json({ message: 'Department not found.' });
  if (Array.isArray(req.body.employeeIds)) {
    await User.updateMany({ department: department._id, _id: { $nin: req.body.employeeIds } }, { $set: { department: null } });
    if (req.body.employeeIds.length) await User.updateMany({ _id: { $in: req.body.employeeIds }, role: { $ne: 'admin' } }, { $set: { department: department._id } });
  }
  const employeeCount = await User.countDocuments({ department: department._id, role: { $ne: 'admin' } });
  res.json({ department: { id: department.id, name: department.name, description: department.description, teamLeadId: department.teamLead?.id || '', teamLeadName: department.teamLead?.name || '', employeeCount, active: department.active, status: department.active ? 'active' : 'deactivated', createdAt: department.createdAt } });
}));
router.patch('/departments/:id', asyncRoute(async (req, res) => {
  const active = req.body.active === true;
  const department = await Department.findByIdAndUpdate(req.params.id, { $set: { active } }, { new: true, runValidators: true });
  if (!department) return res.status(404).json({ message: 'Department not found.' });
  res.json({ department: { id: department.id, active: department.active, status: department.active ? 'active' : 'deactivated' } });
}));

router.get('/projects', asyncRoute(async (_req, res) => {
  const projects = await Project.find().populate('department', 'name').populate('team', 'name email').sort({ updatedAt: -1 });
  res.json({ projects: projects.map(p => ({ id: p.id, name: p.title, title: p.title, code: p.code, description: p.description, status: p.status, progress: p.progress, department: p.department?.name || '', team: p.team, dueDate: p.dueDate })) });
}));
router.post('/projects', asyncRoute(async (req, res) => {
  const project = await Project.create(req.body);
  res.status(201).json({ project: { id: project.id, name: project.title, title: project.title, code: project.code, status: project.status, progress: project.progress } });
}));
router.put('/projects/:id', asyncRoute(async (req, res) => {
  const project = await Project.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true, runValidators: true });
  if (!project) return res.status(404).json({ message: 'Project not found.' });
  res.json({ project: { id: project.id, name: project.title, title: project.title, code: project.code, status: project.status, progress: project.progress } });
}));

router.get('/tasks', asyncRoute(async (_req, res) => {
  const tasks = await Task.find().populate({ path: 'project', select: 'title code department', populate: { path: 'department', select: 'name' } }).populate('assignee', 'name employeeId email').populate('teamLead', 'name employeeId email').sort({ updatedAt: -1 });
  const today = new Date().toISOString().slice(0, 10);
  res.json({ tasks: tasks.map(task => {
    const completed = ['done', 'completed'].includes(task.status);
    const overdue = !completed && task.dueDate && new Date(task.dueDate).toISOString().slice(0, 10) < today;
    return { id: task.id, taskId: task.taskId || `TASK-${task.id.slice(-6).toUpperCase()}`, name: task.title, title: task.title, description: task.description, status: overdue ? 'overdue' : completed ? 'completed' : task.status === 'blocked' ? 'todo' : task.status, priority: task.priority, progress: completed ? 100 : task.progress || 0, projectId: task.project?.id || '', project: task.project?.title || '', projectCode: task.project?.code || '', department: task.project?.department?.name || '', assigneeId: task.assignee?.id || '', assignee: task.assignee?.name || '', teamLeadId: task.teamLead?.id || '', teamLead: task.teamLead?.name || '', startDate: task.startDate, dueDate: task.dueDate, createdAt: task.createdAt };
  }) });
}));
router.post('/tasks', asyncRoute(async (req, res) => {
  const { title, description = '', projectId, assignedEmployeeId = null, assignedTeamLeadId = null, startDate = null, dueDate = null, priority = 'medium', status = 'todo', progress = 0 } = req.body;
  if (!title?.trim() || !projectId) return res.status(400).json({ message: 'Task title and project are required.' });
  const storedStatus = status === 'completed' ? 'done' : status;
  if (!['todo', 'in-progress', 'in-review', 'done'].includes(storedStatus)) return res.status(400).json({ message: 'Choose a valid task status.' });
  if (!['low', 'medium', 'high', 'urgent'].includes(priority)) return res.status(400).json({ message: 'Choose a valid priority.' });
  const task = await Task.create({ taskId: `TASK-${randomBytes(3).toString('hex').toUpperCase()}`, title: title.trim(), description, project: projectId, assignee: assignedEmployeeId || null, teamLead: assignedTeamLeadId || null, startDate: startDate || new Date(), dueDate: dueDate || null, priority, status: storedStatus, progress: storedStatus === 'done' ? 100 : Number(progress) || 0 });
  res.status(201).json({ task: { id: task.id, taskId: task.taskId, title: task.title, status: task.status === 'done' ? 'completed' : task.status } });
}));
router.put('/tasks/:id', asyncRoute(async (req, res) => {
  const { title, description = '', projectId, assignedEmployeeId = null, assignedTeamLeadId = null, startDate = null, dueDate = null, priority = 'medium', status = 'todo', progress = 0 } = req.body;
  const storedStatus = status === 'completed' ? 'done' : status;
  if (!['todo', 'in-progress', 'in-review', 'done'].includes(storedStatus)) return res.status(400).json({ message: 'Choose a valid task status.' });
  if (!['low', 'medium', 'high', 'urgent'].includes(priority)) return res.status(400).json({ message: 'Choose a valid priority.' });
  const task = await Task.findByIdAndUpdate(req.params.id, { $set: { title, description, project: projectId, assignee: assignedEmployeeId || null, teamLead: assignedTeamLeadId || null, startDate: startDate || null, dueDate: dueDate || null, priority, status: storedStatus, progress: storedStatus === 'done' ? 100 : Number(progress) || 0 } }, { new: true, runValidators: true });
  if (!task) return res.status(404).json({ message: 'Task not found.' });
  res.json({ task: { id: task.id, name: task.title, title: task.title, status: task.status } });
}));

router.get('/roles', asyncRoute(async (_req, res) => {
  const roles = await Role.find().sort({ name: 1 });
  res.json({ roles: roles.map(r => ({ id: r.id, name: r.label || r.name, key: r.name, permissions: r.permissions, system: r.system })) });
}));
router.post('/roles', asyncRoute(async (req, res) => {
  const label = req.body.name?.trim();
  if (!label) return res.status(400).json({ message: 'Role name is required.' });
  const name = label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  if (!name) return res.status(400).json({ message: 'Enter a role name with letters or numbers.' });
  if (await Role.exists({ name })) return res.status(409).json({ message: 'A role with this name already exists.' });
  const role = await Role.create({ name, label, permissions: Array.isArray(req.body.permissions) ? req.body.permissions : [] });
  res.status(201).json({ role: { id: role.id, name: role.label, permissions: role.permissions } });
}));
router.put('/roles/:id', asyncRoute(async (req, res) => {
  const label = req.body.name?.trim();
  if (!label) return res.status(400).json({ message: 'Role name is required.' });
  const name = label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const existing = await Role.findById(req.params.id);
  if (!existing) return res.status(404).json({ message: 'Role not found.' });
  if (await Role.exists({ name, _id: { $ne: existing._id } })) return res.status(409).json({ message: 'A role with this name already exists.' });
  const permissions = Array.isArray(req.body.permissions) ? req.body.permissions : [];
  const role = await Role.findByIdAndUpdate(req.params.id, { $set: { name, label, permissions } }, { new: true, runValidators: true });
  if (existing.name !== name) await User.updateMany({ role: existing.name }, { $set: { role: name } });
  res.json({ role: { id: role.id, name: role.label, permissions: role.permissions } });
}));
router.delete('/roles/:id', asyncRoute(async (req, res) => {
  const role = await Role.findById(req.params.id);
  if (!role) return res.status(404).json({ message: 'Role not found.' });
  if (role.system) return res.status(400).json({ message: 'System roles cannot be deleted.' });
  if (await User.exists({ role: role.name })) return res.status(409).json({ message: 'Reassign employees before deleting this role.' });
  await role.deleteOne();
  res.json({ message: 'Role deleted.' });
}));

router.get('/notifications', asyncRoute(async (_req, res) => {
  const notifications = await Notification.find().sort({ createdAt: -1 }).limit(100);
  res.json({ notifications: notifications.map(n => ({ id: n.id, name: n.title, title: n.title, message: n.message, description: n.message, type: n.type, read: n.read, status: n.read ? 'Read' : 'Unread', createdAt: n.createdAt })) });
}));
router.patch('/notifications/read-all', asyncRoute(async (_req, res) => {
  const result = await Notification.updateMany({ read: false }, { $set: { read: true } });
  res.json({ updated: result.modifiedCount || 0 });
}));
router.patch('/notifications/:id', asyncRoute(async (req, res) => {
  const notification = await Notification.findByIdAndUpdate(req.params.id, { $set: { read: req.body.read === true } }, { new: true, runValidators: true });
  if (!notification) return res.status(404).json({ message: 'Notification not found.' });
  res.json({ notification: { id: notification.id, read: notification.read } });
}));
router.delete('/notifications/:id', asyncRoute(async (req, res) => {
  const notification = await Notification.findByIdAndDelete(req.params.id);
  if (!notification) return res.status(404).json({ message: 'Notification not found.' });
  res.json({ message: 'Notification deleted.' });
}));
router.get('/notification-preferences', asyncRoute(async (_req, res) => {
  const setting = await Setting.findOne({ key: 'notification-preferences' });
  res.json({ preferences: setting?.value || {} });
}));
router.put('/notification-preferences', asyncRoute(async (req, res) => {
  const preferences = req.body.preferences;
  if (!preferences || typeof preferences !== 'object' || Array.isArray(preferences)) return res.status(400).json({ message: 'Notification preferences must be an object.' });
  const allowedTypes = ['employee-added', 'employee-deactivated', 'project-created', 'project-deadline', 'project-overdue', 'task-assigned', 'task-completed', 'task-overdue', 'team-lead-assigned', 'department-created'];
  const normalized = Object.fromEntries(allowedTypes.map(type => [type, preferences[type] !== false]));
  const setting = await Setting.findOneAndUpdate({ key: 'notification-preferences' }, { $set: { value: normalized } }, { upsert: true, new: true, runValidators: true });
  await AuditLog.create({ action: 'Notification preferences updated', details: 'Company notification preferences were changed.', actor: req.user._id });
  res.json({ preferences: setting.value });
}));
router.get('/reports', asyncRoute(async (req, res) => {
  const { from, to, departmentId, employeeId } = req.query;
  const dateRange = {};
  if (from && !Number.isNaN(new Date(from).getTime())) dateRange.$gte = new Date(`${from}T00:00:00.000Z`);
  if (to && !Number.isNaN(new Date(to).getTime())) dateRange.$lte = new Date(`${to}T23:59:59.999Z`);
  const hasDateRange = Object.keys(dateRange).length > 0;
  const employeeQuery = { role: { $ne: 'admin' } };
  if (departmentId) employeeQuery.department = departmentId;
  if (employeeId) employeeQuery._id = employeeId;
  if (hasDateRange) employeeQuery.createdAt = dateRange;
  const projectQuery = {};
  if (departmentId) projectQuery.department = departmentId;
  if (hasDateRange) projectQuery.createdAt = dateRange;
  if (employeeId) projectQuery.team = employeeId;
  const [employees, departments, projects, tasks] = await Promise.all([
    User.find(employeeQuery).populate('department', 'name').sort({ name: 1 }).lean(),
    Department.find(departmentId ? { _id: departmentId } : {}).sort({ name: 1 }).lean(),
    Project.find(projectQuery).populate('department', 'name').populate('team', 'name').sort({ updatedAt: -1 }).lean(),
    Task.find(hasDateRange ? { createdAt: dateRange } : {}).populate({ path: 'project', select: 'title department', populate: { path: 'department', select: 'name' } }).populate('assignee', 'name department').sort({ updatedAt: -1 }).lean(),
  ]);
  const filteredTasks = tasks.filter(task => {
    if (employeeId && String(task.assignee?._id || task.assignee) !== employeeId) return false;
    if (departmentId && String(task.project?.department?._id || '') !== departmentId) return false;
    return true;
  });
  const completed = status => ['done', 'completed'].includes(status);
  const today = new Date(); today.setUTCHours(0, 0, 0, 0);
  const employeeReports = employees.map(employee => ({ id: String(employee._id), name: employee.name, department: employee.department?.name || 'Unassigned', role: employee.role, status: employee.active && employee.employmentStatus !== 'inactive' && employee.employmentStatus !== 'deactivated' ? 'Active' : employee.employmentStatus === 'inactive' ? 'Inactive' : 'Deactivated', joiningDate: employee.joiningDate || employee.createdAt }));
  const departmentReports = departments.map(department => {
    const members = employees.filter(employee => String(employee.department?._id || employee.department || '') === String(department._id));
    const relatedProjects = projects.filter(project => String(project.department?._id || project.department || '') === String(department._id));
    const relatedTasks = filteredTasks.filter(task => String(task.project?.department?._id || '') === String(department._id));
    return { id: String(department._id), name: department.name, employees: members.length, active: members.filter(person => person.active && !['inactive', 'deactivated'].includes(person.employmentStatus)).length, inactive: members.filter(person => !person.active || ['inactive', 'deactivated'].includes(person.employmentStatus)).length, projects: relatedProjects.length, tasks: relatedTasks.length };
  });
  const projectReports = projects.map(project => {
    const overdue = project.dueDate && new Date(project.dueDate) < today && project.status !== 'completed';
    const delayDays = overdue ? Math.floor((today - new Date(project.dueDate)) / 86400000) : 0;
    return { id: String(project._id), name: project.title, department: project.department?.name || 'Unassigned', status: project.status === 'completed' ? 'Completed' : project.status === 'in-progress' ? 'In Progress' : project.status, progress: project.progress || 0, dueDate: project.dueDate, delayDays };
  });
  const taskReports = filteredTasks.map(task => {
    const isDone = completed(task.status);
    const isOverdue = !isDone && task.dueDate && new Date(task.dueDate) < today;
    return { id: String(task._id), name: task.title, project: task.project?.title || 'No project', department: task.project?.department?.name || 'Unassigned', employee: task.assignee?.name || 'Unassigned', status: isDone ? 'Completed' : isOverdue ? 'Overdue' : task.status === 'in-progress' ? 'In Progress' : task.status === 'in-review' ? 'In Review' : 'Pending', dueDate: task.dueDate };
  });
  const productivityUsers = employeeId ? employees : employees;
  const performanceReports = productivityUsers.map(employee => {
    const assigned = filteredTasks.filter(task => String(task.assignee?._id || task.assignee || '') === String(employee._id));
    const finished = assigned.filter(task => completed(task.status)).length;
    return { id: String(employee._id), name: employee.name, department: employee.department?.name || 'Unassigned', assigned: assigned.length, completed: finished, productivity: assigned.length ? Math.round(finished / assigned.length * 100) : 0 };
  }).filter(employee => employee.assigned > 0).sort((a, b) => b.productivity - a.productivity || b.completed - a.completed);
  res.json({ employees: employeeReports, departments: departmentReports, projects: projectReports, tasks: taskReports, performance: performanceReports, attendanceEnabled: false });
}));
router.get('/settings', asyncRoute(async (_req, res) => {
  const setting = await Setting.findOne({ key: 'organization' });
  res.json({ settings: [{ id: 'organization', name: 'Organization settings', description: setting?.value?.company?.companyName || setting?.value?.organizationName || 'ManageFlow workspace', status: setting ? 'Configured' : 'Default', value: setting?.value || {} }] });
}));
router.put('/settings', asyncRoute(async (req, res) => {
  const { company = {}, system = {} } = req.body;
  if (typeof company !== 'object' || Array.isArray(company) || typeof system !== 'object' || Array.isArray(system)) return res.status(400).json({ message: 'Company and system settings must be objects.' });
  if (system.workStart && system.workEnd && system.workStart >= system.workEnd) return res.status(400).json({ message: 'Workday end time must be later than its start time.' });
  const value = { company: { companyName: String(company.companyName || '').trim(), logoUrl: company.logoUrl || '', email: company.email || '', phone: company.phone || '', address: company.address || '', website: company.website || '' }, system: { dateFormat: system.dateFormat || 'MM/DD/YYYY', timeFormat: system.timeFormat || '12-hour', workingDays: Array.isArray(system.workingDays) ? system.workingDays : [], workStart: system.workStart || '09:00', workEnd: system.workEnd || '17:00' } };
  const setting = await Setting.findOneAndUpdate({ key: 'organization' }, { $set: { value } }, { upsert: true, new: true, runValidators: true });
  await AuditLog.create({ action: 'Organization settings updated', details: `Company profile and system preferences were updated${value.company.companyName ? ` for ${value.company.companyName}` : ''}.`, actor: req.user._id });
  res.json({ settings: [{ id: setting.id, name: 'Organization settings', description: setting.value.company.companyName || 'ManageFlow workspace', status: 'Configured', value: setting.value }] });
}));
router.get('/audit-logs', asyncRoute(async (_req, res) => {
  const logs = await AuditLog.find().populate('actor', 'name email').sort({ createdAt: -1 }).limit(200).lean();
  res.json({ logs: logs.map(log => ({ id: String(log._id), action: log.action, details: log.details, actor: log.actor?.name || log.actor?.email || 'System', createdAt: log.createdAt })) });
}));

export default router;
