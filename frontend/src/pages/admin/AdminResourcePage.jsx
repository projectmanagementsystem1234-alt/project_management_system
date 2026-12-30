import React, { useEffect, useState } from 'react';
import { Building2, FileText, FolderKanban, Plus, Shield, Users, X } from 'lucide-react';

const apiUrl = (path) => `${import.meta.env.VITE_API_URL || ''}/api/admin/${path}`;
const icons = { employees: Users, departments: Building2, projects: FolderKanban, tasks: FileText, roles: Shield };

export default function AdminResourcePage({ title, resource, description, editable = false, openCreateOnLoad = false }) {
  const [items, setItems] = useState([]); const [busy, setBusy] = useState(true); const [error, setError] = useState('');
  const [dialog, setDialog] = useState(false); const [saving, setSaving] = useState(false); const [formError, setFormError] = useState('');
  const [editing, setEditing] = useState(null); const [form, setForm] = useState({ name: '', email: '', employeeId: '', title: '', departmentId: '', teamLeadId: '', permissions: '', code: '', description: '', status: 'planning', dueDate: '' });
  const Icon = icons[resource] || FileText;

  async function load() {
    setBusy(true); setError('');
    try {
      const response = await fetch(apiUrl(resource), { credentials: 'include' }); const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || `Could not load ${title.toLowerCase()}.`);
      const list = Array.isArray(data) ? data : data[resource] || data.items || [];
      setItems(Array.isArray(list) ? list : []);
    } catch (err) { setError(err.message || 'Unable to connect to the admin API.'); }
    finally { setBusy(false); }
  }
  useEffect(() => { load(); }, [resource]);

  function openCreate() { setEditing(null); setForm({ name: '', email: '', employeeId: '', title: '', departmentId: '', teamLeadId: '', permissions: '', code: '', description: '', status: 'planning', dueDate: '' }); setFormError(''); setDialog(true); }
  function openEdit(item) { setEditing(item); setForm({ name: item.name || item.title || '', email: item.email || '', employeeId: item.employeeId || '', title: item.title || '', departmentId: item.departmentId || '', teamLeadId: item.teamLeadId || '', permissions: Array.isArray(item.permissions) ? item.permissions.join(', ') : item.permissions || '', code: item.code || '', description: item.description || '', status: item.status || 'planning', dueDate: item.dueDate ? String(item.dueDate).slice(0, 10) : '' }); setFormError(''); setDialog(true); }
  useEffect(() => { if (openCreateOnLoad) openCreate(); }, [openCreateOnLoad]);
  async function save(event) {
    event.preventDefault(); setSaving(true); setFormError('');
    const method = editing ? 'PUT' : 'POST'; const target = editing ? `${resource}/${encodeURIComponent(editing.id)}` : resource;
    try {
      const payload = resource === 'projects' ? { title: form.name, code: form.code, description: form.description, status: form.status, dueDate: form.dueDate || null } : form;
      const response = await fetch(apiUrl(target), { method, credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const data = await response.json().catch(() => ({})); if (!response.ok) throw new Error(data.message || 'Could not save these changes.');
      setDialog(false); await load();
    } catch (err) { setFormError(err.message || 'Unable to save changes.'); } finally { setSaving(false); }
  }
  async function deactivate(item) {
    if (!window.confirm(`Deactivate ${item.name || 'this employee'}?`)) return;
    try {
      const response = await fetch(apiUrl(`${resource}/${encodeURIComponent(item.id)}`), { method: 'PATCH', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ active: false, status: 'inactive' }) });
      const data = await response.json().catch(() => ({})); if (!response.ok) throw new Error(data.message || 'Could not deactivate this employee.'); await load();
    } catch (err) { setError(err.message || 'Unable to update employee.'); }
  }
  const label = resource === 'employees' ? 'employee' : resource === 'departments' ? 'department' : resource === 'projects' ? 'project' : 'role';
  const displayName = item => item.name || item.title || item.subject || item.label || item.email || 'Untitled';
  const detail = item => resource === 'employees' ? [item.employeeId && `ID: ${item.employeeId}`, item.email].filter(Boolean).join(' · ') : item.email || item.description || item.department || item.project || (resource === 'roles' ? (Array.isArray(item.permissions) ? item.permissions.join(', ') : item.permissions) : '') || '';

  const actionLabel = resource === 'departments' ? 'Create department' : resource === 'roles' ? 'Create role' : resource === 'projects' ? 'Create project' : 'Add employee';
  return <div className="admin-module"><div className="module-heading"><div className="module-title-icon"><Icon size={20}/></div><div><div className="today-label">ADMIN PANEL</div><h1>{title}</h1><p>{description}</p></div>{editable && <button className="new-project-button" onClick={openCreate}><Plus size={17}/>{actionLabel}</button>}</div>
    {error && <div className="module-alert" role="alert">{error}</div>}
    <section className="panel module-panel"><div className="panel-heading"><div><h2>{title}</h2><p>{busy ? 'Loading…' : `${items.length} ${items.length === 1 ? 'record' : 'records'}`}</p></div></div>
      {busy ? <div className="module-empty">Loading {title.toLowerCase()}…</div> : items.length === 0 ? <div className="module-empty"><Icon size={25}/><strong>No {title.toLowerCase()} yet</strong><span>{editable ? `Add your first ${label} to get started.` : `There are no ${title.toLowerCase()} to display.`}</span>{editable && <button className="new-project-button" onClick={openCreate}><Plus size={16}/>{actionLabel}</button>}</div> : <div className="module-records">{items.map((item, index) => <article className="module-record" key={item.id || index}><div className="record-avatar"><Icon size={17}/></div><div className="record-copy"><strong>{displayName(item)}</strong><span>{resource === 'departments' ? `Team lead: ${item.teamLeadName || item.teamLead || 'Unassigned'}` : detail(item) || item.status || ''}</span></div>{resource === 'employees' && <span className={`record-state ${item.active === false || item.status === 'inactive' ? 'inactive' : ''}`}>{item.active === false || item.status === 'inactive' ? 'Inactive' : item.status || 'Active'}</span>}{editable && <div className="record-actions"><button onClick={() => openEdit(item)}>Edit</button>{resource === 'employees' && item.active !== false && item.status !== 'inactive' && <button className="danger-link" onClick={() => deactivate(item)}>Deactivate</button>}</div>}</article>)}</div>}
    </section>
    {dialog && <div className="modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) setDialog(false); }}><section className="admin-modal" role="dialog" aria-modal="true" aria-labelledby="admin-modal-title"><div className="modal-heading"><div><h2 id="admin-modal-title">{editing ? 'Edit' : 'Create'} {label}</h2><p>{resource === 'departments' ? 'Set up a department and assign its team lead.' : resource === 'roles' ? 'Set the role name and its permissions.' : 'Enter the employee’s workspace details.'}</p></div><button className="more-button" onClick={() => setDialog(false)} aria-label="Close dialog"><X size={18}/></button></div>
      <form className="admin-form" onSubmit={save}><label>{resource === 'departments' ? 'Department name' : resource === 'roles' ? 'Role name' : resource === 'projects' ? 'Project name' : 'Full name'}<input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder={resource === 'departments' ? 'e.g. Product' : resource === 'roles' ? 'e.g. Project manager' : resource === 'projects' ? 'e.g. Website redesign' : 'Employee name'}/></label>{resource === 'employees' ? <><label>Email address<input required type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="name@company.com"/></label><label>Employee ID<input required value={form.employeeId} onChange={e => setForm({ ...form, employeeId: e.target.value })} placeholder="e.g. 294980"/></label><label>Job title<input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="e.g. Product designer"/></label></> : resource === 'departments' ? <label>Team lead employee ID<input value={form.teamLeadId} onChange={e => setForm({ ...form, teamLeadId: e.target.value })} placeholder="Employee ID (optional)"/></label> : resource === 'projects' ? <><label>Project code<input value={form.code} onChange={e => setForm({ ...form, code: e.target.value })} placeholder="e.g. WEB-2026"/></label><label>Description<textarea rows="3" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="What is this project about?"/></label><label>Status<select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}><option value="planning">Planning</option><option value="in-progress">In progress</option><option value="on-track">On track</option><option value="at-risk">At risk</option><option value="paused">Paused</option><option value="completed">Completed</option></select></label><label>Due date<input type="date" value={form.dueDate} onChange={e => setForm({ ...form, dueDate: e.target.value })}/></label></> : <label>Permissions (comma separated)<textarea rows="3" value={form.permissions} onChange={e => setForm({ ...form, permissions: e.target.value })} placeholder="employees.read, projects.manage"/></label>}
        {formError && <div className="notice error">{formError}</div>}<div className="modal-actions"><button type="button" className="cancel-button" onClick={() => setDialog(false)}>Cancel</button><button className="new-project-button" type="submit" disabled={saving}>{saving ? 'Saving…' : editing ? 'Save changes' : actionLabel}</button></div>
      </form></section></div>}
  </div>;
}
