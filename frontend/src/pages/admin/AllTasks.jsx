import React, { useEffect, useMemo, useState } from 'react';
import { ClipboardList, Eye, Pencil, Plus, Search, X } from 'lucide-react';

const apiUrl = path => `${import.meta.env.VITE_API_URL || ''}/api/admin/${path}`;
const emptyForm = { title: '', description: '', projectId: '', assignedEmployeeId: '', assignedTeamLeadId: '', startDate: '', dueDate: '', priority: 'medium', status: 'todo', progress: '0' };
const sections = [
  { key: 'all', label: 'All Tasks' }, { key: 'assigned', label: 'Assigned Tasks' }, { key: 'todo', label: 'Pending Tasks' },
  { key: 'in-progress', label: 'In Progress Tasks' }, { key: 'completed', label: 'Completed Tasks' }, { key: 'overdue', label: 'Overdue Tasks' },
];
const statusLabel = status => ({ todo: 'To Do', 'in-progress': 'In Progress', 'in-review': 'In Review', completed: 'Completed', overdue: 'Overdue' }[status] || status || 'To Do');

export default function AllTasks() {
  const [tasks, setTasks] = useState([]); const [projects, setProjects] = useState([]); const [employees, setEmployees] = useState([]); const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true); const [saving, setSaving] = useState(false); const [error, setError] = useState('');
  const [section, setSection] = useState('all'); const [search, setSearch] = useState(''); const [priorityFilter, setPriorityFilter] = useState('all');
  const [dialog, setDialog] = useState(false); const [editing, setEditing] = useState(null); const [viewing, setViewing] = useState(null); const [form, setForm] = useState(emptyForm); const [formError, setFormError] = useState('');

  async function load() {
    setLoading(true); setError('');
    try {
      const [taskResponse, projectResponse, employeeResponse, leadResponse] = await Promise.all([
        fetch(apiUrl('tasks'), { credentials: 'include' }), fetch(apiUrl('projects'), { credentials: 'include' }),
        fetch(apiUrl('employees'), { credentials: 'include' }), fetch(apiUrl('department-people'), { credentials: 'include' }),
      ]);
      const [taskData, projectData, employeeData, leadData] = await Promise.all([taskResponse.json().catch(() => ({})), projectResponse.json().catch(() => ({})), employeeResponse.json().catch(() => ({})), leadResponse.json().catch(() => ({}))]);
      const failed = [[taskResponse, taskData, 'Could not load tasks.'], [projectResponse, projectData, 'Could not load projects.'], [employeeResponse, employeeData, 'Could not load employees.'], [leadResponse, leadData, 'Could not load team leads.']].find(([response]) => !response.ok);
      if (failed) throw new Error(failed[1].message || failed[2]);
      setTasks(taskData.tasks || []); setProjects(projectData.projects || []); setEmployees(employeeData.employees || []); setLeads(leadData.people || []);
    } catch (loadError) { setError(loadError.message || 'Unable to load task data.'); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);

  const overdue = task => task.status === 'overdue' || Boolean(task.dueDate && new Date(task.dueDate).toISOString().slice(0, 10) < new Date().toISOString().slice(0, 10) && task.status !== 'completed');
  const taskStatus = task => overdue(task) ? 'overdue' : task.status === 'done' ? 'completed' : task.status === 'blocked' ? 'todo' : task.status || 'todo';
  const counts = useMemo(() => ({ all: tasks.length, assigned: tasks.filter(task => task.assigneeId || task.teamLeadId).length, todo: tasks.filter(task => taskStatus(task) === 'todo').length, 'in-progress': tasks.filter(task => taskStatus(task) === 'in-progress').length, completed: tasks.filter(task => taskStatus(task) === 'completed').length, overdue: tasks.filter(overdue).length }), [tasks]);
  const filteredTasks = useMemo(() => tasks.filter(task => {
    const status = taskStatus(task);
    const matchesSection = section === 'all' || (section === 'assigned' ? Boolean(task.assigneeId || task.teamLeadId) : status === section);
    const query = search.trim().toLowerCase();
    const matchesQuery = !query || [task.taskId, task.title, task.description, task.project, task.projectCode, task.department, task.assignee, task.teamLead].some(value => String(value || '').toLowerCase().includes(query));
    return matchesSection && matchesQuery && (priorityFilter === 'all' || task.priority === priorityFilter);
  }), [tasks, section, search, priorityFilter]);

  function openCreate() { setEditing(null); setForm({ ...emptyForm, projectId: projects[0]?.id || '', startDate: new Date().toISOString().slice(0, 10) }); setFormError(''); setDialog(true); setViewing(null); }
  function openEdit(task) { setEditing(task); setForm({ title: task.title || '', description: task.description || '', projectId: task.projectId || '', assignedEmployeeId: task.assigneeId || '', assignedTeamLeadId: task.teamLeadId || '', startDate: task.startDate ? String(task.startDate).slice(0, 10) : '', dueDate: task.dueDate ? String(task.dueDate).slice(0, 10) : '', priority: task.priority || 'medium', status: taskStatus(task) === 'overdue' ? 'todo' : taskStatus(task), progress: String(task.progress || 0) }); setFormError(''); setDialog(true); setViewing(null); }
  function update(key, value) { setForm(current => ({ ...current, [key]: value })); }
  async function save(event) {
    event.preventDefault(); setSaving(true); setFormError('');
    try {
      const path = editing ? `tasks/${encodeURIComponent(editing.id)}` : 'tasks';
      const payload = { ...form, progress: Number(form.progress) || 0, assignedEmployeeId: form.assignedEmployeeId || null, assignedTeamLeadId: form.assignedTeamLeadId || null, startDate: form.startDate || null, dueDate: form.dueDate || null };
      const response = await fetch(apiUrl(path), { method: editing ? 'PUT' : 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const data = await response.json().catch(() => ({})); if (!response.ok) throw new Error(data.message || 'Could not save task.');
      setDialog(false); await load();
    } catch (saveError) { setFormError(saveError.message || 'Unable to save task.'); }
    finally { setSaving(false); }
  }
  const projectInfo = projects.find(project => project.id === form.projectId);
  const date = value => value && !Number.isNaN(new Date(value).getTime()) ? new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(value)) : '—';

  return <div className="admin-module task-module">
    <div className="module-heading"><div className="module-title-icon"><ClipboardList size={20}/></div><div><h1>Task Management</h1><p>Create, assign, and monitor task progress across projects.</p></div><button className="new-project-button" onClick={openCreate}><Plus size={17}/> Create Task</button></div>
    {error && <div className="module-alert" role="alert">{error}</div>}
    <section className="task-tabs" aria-label="Task sections">{sections.map(item => <button key={item.key} className={section === item.key ? 'active' : ''} onClick={() => setSection(item.key)}>{item.label}<span>{counts[item.key]}</span></button>)}</section>
    <section className="panel task-panel"><div className="task-toolbar"><div><h2>{sections.find(item => item.key === section)?.label}</h2><p>{filteredTasks.length} task{filteredTasks.length === 1 ? '' : 's'}</p></div><div className="task-filters"><label className="employee-search"><Search size={15}/><input aria-label="Search tasks" value={search} onChange={event => setSearch(event.target.value)} placeholder="Search tasks"/></label><select aria-label="Filter by priority" value={priorityFilter} onChange={event => setPriorityFilter(event.target.value)}><option value="all">All priorities</option>{['low', 'medium', 'high', 'urgent'].map(priority => <option key={priority} value={priority}>{capitalize(priority)}</option>)}</select></div></div>
      {loading ? <div className="employee-empty">Loading tasks…</div> : filteredTasks.length ? <div className="task-table-wrap"><table className="task-table"><thead><tr><th>TASK</th><th>PROJECT / DEPARTMENT</th><th>ASSIGNED TO</th><th>PRIORITY</th><th>START DATE</th><th>DEADLINE</th><th>PROGRESS</th><th>STATUS</th><th>ACTIONS</th></tr></thead><tbody>{filteredTasks.map(task => {
        const status = taskStatus(task);
        return <tr key={task.id}><td><div className="task-identity"><strong>{task.title}</strong><small>{task.taskId}</small></div></td><td><div className="task-project-cell"><strong>{task.project || 'No project'}</strong><small>{task.department || 'No department'}</small></div></td><td><div className="task-assignee-cell"><strong>{task.assignee || 'Unassigned'}</strong><small>{task.teamLead ? `Lead: ${task.teamLead}` : 'No team lead'}</small></div></td><td><span className={`task-priority ${task.priority || 'medium'}`}>{capitalize(task.priority || 'medium')}</span></td><td>{date(task.startDate)}</td><td className={status === 'overdue' ? 'task-overdue-date' : ''}>{date(task.dueDate)}</td><td><div className="task-progress-cell"><span>{status === 'completed' ? 100 : task.progress || 0}%</span><i><b style={{ width: `${status === 'completed' ? 100 : task.progress || 0}%` }}/></i></div></td><td><span className={`task-status-pill ${status}`}>{statusLabel(status)}</span></td><td><div className="employee-actions"><button title="View task" aria-label={`View ${task.title}`} onClick={() => setViewing(task)}><Eye size={15}/></button><button title="Edit task" aria-label={`Edit ${task.title}`} onClick={() => openEdit(task)}><Pencil size={15}/></button></div></td></tr>;
      })}</tbody></table></div> : <div className="employee-empty"><ClipboardList size={24}/><strong>No tasks found</strong><span>Create a task or adjust the search and filters.</span>{section === 'all' && <button className="new-project-button" onClick={openCreate}><Plus size={15}/> Create Task</button>}</div>}
    </section>
    {dialog && <div className="modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) setDialog(false); }}><section className="admin-modal task-modal" role="dialog" aria-modal="true" aria-labelledby="task-form-heading"><div className="modal-heading"><div><h2 id="task-form-heading">{editing ? 'Edit task' : 'Create task'}</h2><p>Set task details, assignment, and deadlines.</p></div><button className="more-button" onClick={() => setDialog(false)} aria-label="Close dialog"><X size={18}/></button></div><form className="admin-form task-form" onSubmit={save}>
      {editing && <label>Task ID<input readOnly value={editing.taskId}/></label>}<label>Task title<input required value={form.title} onChange={event => update('title', event.target.value)} placeholder="Enter task title"/></label><label className="task-description-field">Task description<textarea rows="3" value={form.description} onChange={event => update('description', event.target.value)} placeholder="Describe the task"/></label><label>Project<select required value={form.projectId} onChange={event => update('projectId', event.target.value)}><option value="">Select a project</option>{projects.map(project => <option key={project.id} value={project.id}>{project.title || project.name}{project.code ? ` · ${project.code}` : ''}</option>)}</select></label><label>Department<input readOnly value={projectInfo?.department || 'Set a department on the selected project'}/></label><label>Assigned employee<select value={form.assignedEmployeeId} onChange={event => update('assignedEmployeeId', event.target.value)}><option value="">Unassigned</option>{employees.filter(employee => employee.active !== false).map(employee => <option key={employee.id} value={employee.id}>{employee.name} · {employee.employeeId || employee.role}</option>)}</select></label><label>Assigned team lead<select value={form.assignedTeamLeadId} onChange={event => update('assignedTeamLeadId', event.target.value)}><option value="">Unassigned</option>{leads.map(person => <option key={person.id} value={person.id}>{person.name} · {person.role}</option>)}</select></label><label>Start date<input type="date" value={form.startDate} onChange={event => update('startDate', event.target.value)}/></label><label>Due date<input type="date" value={form.dueDate} onChange={event => update('dueDate', event.target.value)}/></label><label>Priority<select value={form.priority} onChange={event => update('priority', event.target.value)}>{['low', 'medium', 'high', 'urgent'].map(priority => <option key={priority} value={priority}>{capitalize(priority)}</option>)}</select></label><label>Status<select value={form.status} onChange={event => update('status', event.target.value)}><option value="todo">To Do</option><option value="in-progress">In Progress</option><option value="in-review">In Review</option><option value="completed">Completed</option></select></label><label>Progress (%)<input type="number" min="0" max="100" value={form.status === 'completed' ? 100 : form.progress} onChange={event => update('progress', event.target.value)} disabled={form.status === 'completed'}/></label>
      {formError && <div className="notice error">{formError}</div>}<div className="modal-actions"><button type="button" className="cancel-button" onClick={() => setDialog(false)}>Cancel</button><button className="new-project-button" type="submit" disabled={saving}>{saving ? 'Saving…' : editing ? 'Save changes' : 'Create Task'}</button></div></form></section></div>}
    {viewing && <div className="modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) setViewing(null); }}><section className="admin-modal task-details-modal" role="dialog" aria-modal="true" aria-labelledby="task-details-heading"><button className="more-button task-details-close" onClick={() => setViewing(null)} aria-label="Close task details"><X size={18}/></button><div className="task-details-title"><span><ClipboardList size={20}/></span><div><small>{viewing.taskId}</small><h2 id="task-details-heading">{viewing.title}</h2></div></div><p className="task-details-description">{viewing.description || 'No description provided.'}</p><div className="task-details-grid"><TaskDetail label="Project" value={viewing.project}/><TaskDetail label="Department" value={viewing.department}/><TaskDetail label="Assigned employee" value={viewing.assignee}/><TaskDetail label="Assigned team lead" value={viewing.teamLead}/><TaskDetail label="Start date" value={date(viewing.startDate)}/><TaskDetail label="Due date" value={date(viewing.dueDate)}/><TaskDetail label="Priority" value={capitalize(viewing.priority)}/><TaskDetail label="Status" value={statusLabel(taskStatus(viewing))}/><TaskDetail label="Progress" value={`${taskStatus(viewing) === 'completed' ? 100 : viewing.progress || 0}%`}/></div><div className="modal-actions"><button className="cancel-button" onClick={() => setViewing(null)}>Close</button><button className="new-project-button" onClick={() => openEdit(viewing)}><Pencil size={14}/> Edit task</button></div></section></div>}
  </div>;
}

function TaskDetail({ label, value }) { return <div><span>{label}</span><strong>{value || '—'}</strong></div>; }
function capitalize(value = '') { return value.charAt(0).toUpperCase() + value.slice(1); }
