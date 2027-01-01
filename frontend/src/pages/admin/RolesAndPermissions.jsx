import React, { useEffect, useState } from 'react';
import { Plus, Shield, Pencil, Trash2, Users, X } from 'lucide-react';

const apiUrl = path => `${import.meta.env.VITE_API_URL || ''}/api/admin/${path}`;
const categories = [
  ['dashboard', 'Dashboard access'], ['employees', 'Employee management'], ['departments', 'Department management'],
  ['projects', 'Project management'], ['tasks', 'Task management'], ['reports', 'Reports access'],
  ['notifications', 'Notification access'], ['settings', 'Settings access'],
];
const actions = ['view', 'create', 'edit', 'delete'];
const keyFor = name => name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const display = value => value.replace(/-/g, ' ').replace(/\b\w/g, letter => letter.toUpperCase());
const blankPermissions = () => Object.fromEntries(categories.map(([key]) => [key, []]));
function permissionsToGrid(permissions = []) {
  const grid = blankPermissions();
  for (const permission of permissions) {
    if (permission === '*') for (const key of Object.keys(grid)) grid[key] = [...actions];
    const [category, action] = String(permission).split('.');
    if (grid[category] && actions.includes(action) && !grid[category].includes(action)) grid[category].push(action);
    if (grid[category] && action === 'manage') grid[category] = [...actions];
  }
  return grid;
}
function gridToPermissions(grid) { return Object.entries(grid).flatMap(([category, selected]) => selected.map(action => `${category}.${action}`)); }

export default function RolesAndPermissions() {
  const [roles, setRoles] = useState([]); const [employees, setEmployees] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  const [tab, setTab] = useState('roles'); const [dialog, setDialog] = useState(false); const [editing, setEditing] = useState(null); const [saving, setSaving] = useState(false); const [formError, setFormError] = useState('');
  const [name, setName] = useState(''); const [grid, setGrid] = useState(blankPermissions()); const [selectedEmployee, setSelectedEmployee] = useState(''); const [selectedRole, setSelectedRole] = useState('');
  async function load() {
    setLoading(true); setError('');
    try {
      const [roleResponse, employeeResponse] = await Promise.all([fetch(apiUrl('roles'), { credentials: 'include' }), fetch(apiUrl('employees'), { credentials: 'include' })]);
      const [roleData, employeeData] = await Promise.all([roleResponse.json().catch(() => ({})), employeeResponse.json().catch(() => ({}))]);
      if (!roleResponse.ok) throw new Error(roleData.message || 'Could not load roles.');
      if (!employeeResponse.ok) throw new Error(employeeData.message || 'Could not load employees.');
      setRoles(roleData.roles || []); setEmployees(employeeData.employees || []);
    } catch (err) { setError(err.message || 'Unable to load roles.'); } finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  function openCreate() { setEditing(null); setName(''); setGrid(blankPermissions()); setFormError(''); setDialog(true); }
  function openEdit(role) { setEditing(role); setName(role.name || ''); setGrid(permissionsToGrid(role.permissions)); setFormError(''); setDialog(true); }
  function toggle(category, action) { setGrid(current => ({ ...current, [category]: current[category].includes(action) ? current[category].filter(item => item !== action) : [...current[category], action] })); }
  async function save(event) {
    event.preventDefault(); setSaving(true); setFormError('');
    try {
      const response = await fetch(apiUrl(editing ? `roles/${encodeURIComponent(editing.id)}` : 'roles'), { method: editing ? 'PUT' : 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, permissions: gridToPermissions(grid) }) });
      const data = await response.json().catch(() => ({})); if (!response.ok) throw new Error(data.message || 'Could not save role.');
      setDialog(false); await load();
    } catch (err) { setFormError(err.message || 'Unable to save role.'); } finally { setSaving(false); }
  }
  async function remove(role) {
    if (!window.confirm(`Delete the ${role.name} role?`)) return;
    try { const response = await fetch(apiUrl(`roles/${encodeURIComponent(role.id)}`), { method: 'DELETE', credentials: 'include' }); const data = await response.json().catch(() => ({})); if (!response.ok) throw new Error(data.message || 'Could not delete role.'); await load(); }
    catch (err) { setError(err.message || 'Unable to delete role.'); }
  }
  async function assign(event) {
    event.preventDefault(); if (!selectedEmployee || !selectedRole) return;
    setSaving(true); setError('');
    try { const response = await fetch(apiUrl(`employees/${encodeURIComponent(selectedEmployee)}`), { method: 'PATCH', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role: selectedRole }) }); const data = await response.json().catch(() => ({})); if (!response.ok) throw new Error(data.message || 'Could not assign role.'); setSelectedEmployee(''); await load(); }
    catch (err) { setError(err.message || 'Unable to assign role.'); } finally { setSaving(false); }
  }
  const activeEmployees = employees.filter(employee => employee.active !== false);
  return <div className="admin-module roles-module">
    <div className="module-heading"><div className="module-title-icon"><Shield size={20}/></div><div><div className="today-label">ADMIN PANEL</div><h1>Roles &amp; Permissions</h1><p>Define access for each role and assign roles to employees.</p></div><button className="new-project-button" onClick={openCreate}><Plus size={17}/> Create Role</button></div>
    {error && <div className="module-alert" role="alert">{error}</div>}
    <div className="role-tabs"><button className={tab === 'roles' ? 'active' : ''} onClick={() => setTab('roles')}><Shield size={15}/> All Roles <span>{roles.length}</span></button><button className={tab === 'assign' ? 'active' : ''} onClick={() => setTab('assign')}><Users size={15}/> Assign Roles</button></div>
    {tab === 'roles' ? <section className="role-card-grid">{loading ? <div className="employee-empty">Loading roles…</div> : roles.map(role => <article className="role-card" key={role.id}><div className="role-card-heading"><span className="role-icon"><Shield size={18}/></span><div><h2>{role.name}</h2><small>{role.system ? 'System role' : 'Custom role'}</small></div></div><div className="role-permission-list">{categories.map(([key, label]) => { const selected = permissionsToGrid(role.permissions)[key]; return selected.length ? <span key={key}>{label}: {selected.includes('view') ? 'View' : ''}{selected.includes('create') ? ' · Create' : ''}{selected.includes('edit') ? ' · Edit' : ''}{selected.includes('delete') ? ' · Delete' : ''}</span> : null; })}{!role.permissions?.length && <span>No permissions enabled</span>}</div><div className="role-card-footer"><span>{employees.filter(employee => employee.role === role.key).length} assigned</span><div><button onClick={() => openEdit(role)} aria-label={`Edit ${role.name}`}><Pencil size={15}/> Edit</button>{!role.system && <button className="role-delete" onClick={() => remove(role)} aria-label={`Delete ${role.name}`}><Trash2 size={15}/> Delete</button>}</div></div></article>)}{!loading && !roles.length && <div className="employee-empty">No roles found.</div>}</section> : <section className="panel role-assign-panel"><div className="panel-heading"><div><h2>Assign a role</h2><p>Choose an employee and the role they should use.</p></div></div><form className="role-assign-form" onSubmit={assign}><label>Employee<select required value={selectedEmployee} onChange={event => setSelectedEmployee(event.target.value)}><option value="">Select employee</option>{activeEmployees.map(employee => <option key={employee.id} value={employee.id}>{employee.name} · {employee.employeeId || employee.email}</option>)}</select></label><label>Role<select required value={selectedRole} onChange={event => setSelectedRole(event.target.value)}><option value="">Select role</option>{roles.map(role => <option key={role.id} value={role.key}>{role.name}</option>)}</select></label><button className="new-project-button" disabled={saving || !activeEmployees.length}>{saving ? 'Saving…' : 'Assign role'}</button></form><div className="role-assignment-list">{activeEmployees.map(employee => <div key={employee.id}><span>{employee.name}<small>{employee.email}</small></span><strong>{display(employee.role || 'employee')}</strong></div>)}</div></section>}
    {dialog && <div className="modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) setDialog(false); }}><section className="admin-modal role-modal" role="dialog" aria-modal="true" aria-labelledby="role-form-heading"><div className="modal-heading"><div><h2 id="role-form-heading">{editing ? 'Edit role' : 'Create role'}</h2><p>Set access for each area of the workspace.</p></div><button className="more-button" onClick={() => setDialog(false)} aria-label="Close dialog"><X size={18}/></button></div><form onSubmit={save}><label className="role-name-field">Role name<input required maxLength="60" value={name} onChange={event => setName(event.target.value)} placeholder="e.g. Project coordinator"/></label><div className="role-permissions-heading"><strong>Permissions</strong><span>Choose view, create, edit, and delete access.</span></div><div className="permission-table-wrap"><table className="permission-table"><thead><tr><th>Category</th>{actions.map(action => <th key={action}>{display(action)}</th>)}</tr></thead><tbody>{categories.map(([category, label]) => <tr key={category}><td>{label}</td>{actions.map(action => <td key={action}><input type="checkbox" aria-label={`${display(action)} ${label}`} checked={grid[category].includes(action)} onChange={() => toggle(category, action)}/></td>)}</tr>)}</tbody></table></div>{formError && <div className="notice error">{formError}</div>}<div className="modal-actions"><button type="button" className="cancel-button" onClick={() => setDialog(false)}>Cancel</button><button className="new-project-button" disabled={saving}>{saving ? 'Saving…' : editing ? 'Save changes' : 'Create role'}</button></div></form></section></div>}
  </div>;
}
