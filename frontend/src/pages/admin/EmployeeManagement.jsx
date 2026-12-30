import React, { useEffect, useMemo, useState } from 'react';
import { Eye, Pencil, Plus, Search, UserRound, UserRoundX, Users, X } from 'lucide-react';

const apiUrl = path => `${import.meta.env.VITE_API_URL || ''}/api/admin/${path}`;
const blankForm = { employeeId: '', profilePhoto: '', name: '', email: '', phone: '', departmentId: '', title: '', role: 'employee', reportingManagerId: '', joiningDate: '', employmentStatus: 'active' };
const tabs = [
  { key: 'all', label: 'All Employees' }, { key: 'active', label: 'Active Employees' },
  { key: 'inactive', label: 'Inactive Employees' }, { key: 'deactivated', label: 'Deactivated Employees' },
];

export default function EmployeeManagement() {
  const [employees, setEmployees] = useState([]); const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true); const [saving, setSaving] = useState(false); const [error, setError] = useState('');
  const [tab, setTab] = useState('all'); const [search, setSearch] = useState(''); const [departmentFilter, setDepartmentFilter] = useState(''); const [roleFilter, setRoleFilter] = useState('');
  const [formOpen, setFormOpen] = useState(false); const [editing, setEditing] = useState(null); const [viewing, setViewing] = useState(null); const [form, setForm] = useState(blankForm); const [formError, setFormError] = useState('');

  async function load() {
    setLoading(true); setError('');
    try {
      const [employeeResponse, departmentResponse] = await Promise.all([
        fetch(apiUrl('employees'), { credentials: 'include' }), fetch(apiUrl('departments'), { credentials: 'include' }),
      ]);
      const [employeeData, departmentData] = await Promise.all([employeeResponse.json().catch(() => ({})), departmentResponse.json().catch(() => ({}))]);
      if (!employeeResponse.ok) throw new Error(employeeData.message || 'Could not load employees.');
      if (!departmentResponse.ok) throw new Error(departmentData.message || 'Could not load departments.');
      setEmployees(employeeData.employees || []); setDepartments(departmentData.departments || []);
    } catch (loadError) { setError(loadError.message || 'Unable to connect to the admin API.'); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);

  const counts = useMemo(() => ({
    all: employees.length,
    active: employees.filter(employee => (employee.employmentStatus || (employee.active ? 'active' : 'deactivated')) === 'active').length,
    inactive: employees.filter(employee => employee.employmentStatus === 'inactive').length,
    deactivated: employees.filter(employee => (employee.employmentStatus || (employee.active ? 'active' : 'deactivated')) === 'deactivated').length,
  }), [employees]);
  const filteredEmployees = useMemo(() => employees.filter(employee => {
    const status = employee.employmentStatus || (employee.active ? 'active' : 'deactivated');
    const matchesTab = tab === 'all' || status === tab;
    const query = search.trim().toLowerCase();
    const matchesSearch = !query || [employee.employeeId, employee.name, employee.email, employee.phone, employee.title, employee.role, employee.department, employee.reportingManagerName].some(value => String(value || '').toLowerCase().includes(query));
    return matchesTab && matchesSearch && (!departmentFilter || employee.departmentId === departmentFilter) && (!roleFilter || employee.role === roleFilter);
  }), [employees, tab, search, departmentFilter, roleFilter]);

  function openAdd() { setEditing(null); setForm(blankForm); setFormError(''); setFormOpen(true); setViewing(null); }
  function openEdit(employee) {
    setEditing(employee); setForm({ employeeId: employee.employeeId || '', profilePhoto: employee.profilePhoto || '', name: employee.name || '', email: employee.email || '', phone: employee.phone || '', departmentId: employee.departmentId || '', title: employee.title || '', role: employee.role || 'employee', reportingManagerId: employee.reportingManagerId || '', joiningDate: employee.joiningDate ? String(employee.joiningDate).slice(0, 10) : '', employmentStatus: employee.employmentStatus || (employee.active ? 'active' : 'deactivated') });
    setFormError(''); setFormOpen(true); setViewing(null);
  }
  async function save(event) {
    event.preventDefault(); setSaving(true); setFormError('');
    try {
      const endpoint = editing ? `employees/${encodeURIComponent(editing.id)}` : 'employees';
      const response = await fetch(apiUrl(endpoint), { method: editing ? 'PUT' : 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, departmentId: form.departmentId || null, reportingManagerId: form.reportingManagerId || null, joiningDate: form.joiningDate || null }) });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.message || 'Could not save employee details.');
      setFormOpen(false); await load();
    } catch (saveError) { setFormError(saveError.message || 'Unable to save employee details.'); }
    finally { setSaving(false); }
  }
  async function changeStatus(employee) {
    const current = employee.employmentStatus || (employee.active ? 'active' : 'deactivated');
    const nextStatus = current === 'active' ? 'deactivated' : 'active';
    const label = nextStatus === 'active' ? 'activate' : 'deactivate';
    if (!window.confirm(`Do you want to ${label} ${employee.name}?`)) return;
    try {
      const response = await fetch(apiUrl(`employees/${encodeURIComponent(employee.id)}`), { method: 'PATCH', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ employmentStatus: nextStatus }) });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.message || `Could not ${label} this employee.`);
      await load();
    } catch (statusError) { setError(statusError.message || 'Unable to update employee status.'); }
  }
  function update(key, value) { setForm(current => ({ ...current, [key]: value })); }

  return <div className="admin-module employee-module">
    <div className="module-heading"><div className="module-title-icon"><Users size={20}/></div><div><h1>Employee Management</h1><p>Add, update, search, and manage employee records.</p></div><button className="new-project-button" onClick={openAdd}><Plus size={17}/> Add Employee</button></div>
    {error && <div className="module-alert" role="alert">{error}</div>}
    <section className="employee-tabs" aria-label="Employee sections">{tabs.map(item => <button key={item.key} className={tab === item.key ? 'active' : ''} onClick={() => setTab(item.key)}>{item.label}<span>{counts[item.key]}</span></button>)}</section>
    <section className="panel employee-panel"><div className="employee-toolbar"><div><h2>{tabs.find(item => item.key === tab)?.label}</h2><p>{filteredEmployees.length} employee{filteredEmployees.length === 1 ? '' : 's'}</p></div><div className="employee-filters"><label className="employee-search"><Search size={15}/><input aria-label="Search employees" value={search} onChange={event => setSearch(event.target.value)} placeholder="Search employees"/></label><select aria-label="Filter by department" value={departmentFilter} onChange={event => setDepartmentFilter(event.target.value)}><option value="">All departments</option>{departments.map(department => <option key={department.id} value={department.id}>{department.name}</option>)}</select><select aria-label="Filter by role" value={roleFilter} onChange={event => setRoleFilter(event.target.value)}><option value="">All roles</option>{[...new Set(employees.map(employee => employee.role).filter(Boolean))].sort().map(role => <option key={role} value={role}>{formatRole(role)}</option>)}</select></div></div>
      {loading ? <div className="employee-empty">Loading employees…</div> : filteredEmployees.length ? <div className="employee-table-wrap"><table className="employee-table"><thead><tr><th>EMPLOYEE</th><th>EMPLOYEE ID</th><th>DEPARTMENT</th><th>DESIGNATION</th><th>ROLE</th><th>STATUS</th><th>ACTIONS</th></tr></thead><tbody>{filteredEmployees.map(employee => {
        const status = employee.employmentStatus || (employee.active ? 'active' : 'deactivated');
        return <tr key={employee.id}><td><div className="employee-identity"><EmployeeAvatar employee={employee}/><span><strong>{employee.name}</strong><small>{employee.email}</small></span></div></td><td>{employee.employeeId || '—'}</td><td>{employee.department || 'Unassigned'}</td><td>{employee.title || '—'}</td><td><span className="employee-role-tag">{formatRole(employee.role)}</span></td><td><span className={`employee-status-pill ${status}`}>{formatRole(status)}</span></td><td><div className="employee-actions"><button title="View employee details" aria-label={`View ${employee.name}`} onClick={() => setViewing(employee)}><Eye size={15}/></button><button title="Edit employee" aria-label={`Edit ${employee.name}`} onClick={() => openEdit(employee)}><Pencil size={15}/></button><button title={status === 'active' ? 'Deactivate employee' : 'Activate employee'} aria-label={`${status === 'active' ? 'Deactivate' : 'Activate'} ${employee.name}`} onClick={() => changeStatus(employee)}>{status === 'active' ? <UserRoundX size={15}/> : <UserRound size={15}/>}</button></div></td></tr>;
      })}</tbody></table></div> : <div className="employee-empty"><Users size={24}/><strong>No employees found</strong><span>Adjust the filters or add an employee to this section.</span>{tab === 'all' && <button className="new-project-button" onClick={openAdd}><Plus size={15}/> Add Employee</button>}</div>}
    </section>
    {formOpen && <div className="modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) setFormOpen(false); }}><section className="admin-modal employee-modal" role="dialog" aria-modal="true" aria-labelledby="employee-form-title"><div className="modal-heading"><div><h2 id="employee-form-title">{editing ? 'Edit employee' : 'Add employee'}</h2><p>Enter the employee’s workspace details.</p></div><button className="more-button" onClick={() => setFormOpen(false)} aria-label="Close dialog"><X size={18}/></button></div>
      <form className="admin-form employee-form" onSubmit={save}><label>Employee ID<input required value={form.employeeId} onChange={event => update('employeeId', event.target.value)} placeholder="e.g. 294980"/></label><label>Profile photo URL (optional)<input type="url" value={form.profilePhoto} onChange={event => update('profilePhoto', event.target.value)} placeholder="https://…"/><small>Leave blank to use the employee’s initials.</small></label><label>Full name<input required value={form.name} onChange={event => update('name', event.target.value)} placeholder="Employee name"/></label><label>Email address<input required type="email" value={form.email} onChange={event => update('email', event.target.value)} placeholder="name@company.com"/></label><label>Phone number<input type="tel" value={form.phone} onChange={event => update('phone', event.target.value)} placeholder="Phone number"/></label><label>Department<select value={form.departmentId} onChange={event => update('departmentId', event.target.value)}><option value="">Unassigned</option>{departments.map(department => <option key={department.id} value={department.id}>{department.name}</option>)}</select></label><label>Designation<input value={form.title} onChange={event => update('title', event.target.value)} placeholder="e.g. Product designer"/></label><label>Role<select value={form.role} onChange={event => update('role', event.target.value)}><option value="employee">Employee</option><option value="team-lead">Team Lead</option><option value="manager">Manager</option><option value="admin">Administrator</option></select></label><label>Reporting manager<select value={form.reportingManagerId} onChange={event => update('reportingManagerId', event.target.value)}><option value="">No reporting manager</option>{employees.filter(employee => employee.id !== editing?.id && (employee.employmentStatus || (employee.active ? 'active' : 'deactivated')) === 'active').map(employee => <option key={employee.id} value={employee.id}>{employee.name} · {employee.employeeId || employee.role}</option>)}</select></label><label>Joining date<input type="date" value={form.joiningDate} onChange={event => update('joiningDate', event.target.value)}/></label><label>Employment status<select value={form.employmentStatus} onChange={event => update('employmentStatus', event.target.value)}><option value="active">Active</option><option value="inactive">Inactive</option><option value="deactivated">Deactivated</option></select></label>
        {formError && <div className="notice error">{formError}</div>}<div className="modal-actions"><button type="button" className="cancel-button" onClick={() => setFormOpen(false)}>Cancel</button><button className="new-project-button" type="submit" disabled={saving}>{saving ? 'Saving…' : editing ? 'Save changes' : 'Add Employee'}</button></div>
      </form></section></div>}
    {viewing && <div className="modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) setViewing(null); }}><section className="admin-modal employee-details-modal" role="dialog" aria-modal="true" aria-labelledby="employee-details-title"><button className="more-button employee-details-close" onClick={() => setViewing(null)} aria-label="Close details"><X size={18}/></button><div className="employee-profile-header"><EmployeeAvatar employee={viewing} large/><div><div className="today-label">EMPLOYEE PROFILE</div><h2 id="employee-details-title">{viewing.name}</h2><p>{viewing.title || formatRole(viewing.role)}</p></div></div><div className="employee-detail-grid">{[['Employee ID', viewing.employeeId], ['Email address', viewing.email], ['Phone number', viewing.phone], ['Department', viewing.department], ['Designation', viewing.title], ['Role', formatRole(viewing.role)], ['Reporting manager', viewing.reportingManagerName], ['Joining date', viewing.joiningDate ? new Date(viewing.joiningDate).toLocaleDateString() : '—'], ['Employment status', formatRole(viewing.employmentStatus || (viewing.active ? 'active' : 'deactivated'))]].map(([label, value]) => <div className="employee-detail-item" key={label}><span>{label}</span><strong>{value || '—'}</strong></div>)}</div><div className="modal-actions"><button className="cancel-button" onClick={() => setViewing(null)}>Close</button><button className="new-project-button" onClick={() => openEdit(viewing)}><Pencil size={14}/> Edit employee</button></div></section></div>}
  </div>;
}

function EmployeeAvatar({ employee, large = false }) {
  return employee.profilePhoto ? <img className={`employee-avatar${large ? ' large' : ''}`} src={employee.profilePhoto} alt=""/> : <span className={`employee-avatar employee-avatar-fallback${large ? ' large' : ''}`}>{employee.name?.trim()?.[0]?.toUpperCase() || <UserRound size={large ? 25 : 16}/>}</span>;
}
function formatRole(value = '') { return String(value).replaceAll('-', ' ').replace(/\b\w/g, letter => letter.toUpperCase()) || '—'; }
