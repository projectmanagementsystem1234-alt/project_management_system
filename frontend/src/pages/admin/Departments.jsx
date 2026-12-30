import React, { useMemo, useState, useEffect } from 'react';
import { Building2, Eye, Pencil, Plus, Search, UserRound, UserRoundCheck, Users, X } from 'lucide-react';

const apiUrl = path => `${import.meta.env.VITE_API_URL || ''}/api/admin/${path}`;
const exampleDepartments = ['fullstack', 'database', 'testing', 'cybersecurity'];
const blankForm = { name: '', description: '', teamLeadId: '', employeeIds: [], status: 'active' };

export default function Departments() {
  const [departments, setDepartments] = useState([]); const [employees, setEmployees] = useState([]); const [leadCandidates, setLeadCandidates] = useState([]);
  const [loading, setLoading] = useState(true); const [saving, setSaving] = useState(false); const [error, setError] = useState('');
  const [search, setSearch] = useState(''); const [statusFilter, setStatusFilter] = useState('all');
  const [formOpen, setFormOpen] = useState(false); const [editing, setEditing] = useState(null); const [viewing, setViewing] = useState(null); const [form, setForm] = useState(blankForm); const [formError, setFormError] = useState('');

  async function load() {
    setLoading(true); setError('');
    try {
      const [departmentResponse, employeeResponse, peopleResponse] = await Promise.all([fetch(apiUrl('departments'), { credentials: 'include' }), fetch(apiUrl('employees'), { credentials: 'include' }), fetch(apiUrl('department-people'), { credentials: 'include' })]);
      const [departmentData, employeeData, peopleData] = await Promise.all([departmentResponse.json().catch(() => ({})), employeeResponse.json().catch(() => ({})), peopleResponse.json().catch(() => ({}))]);
      if (!departmentResponse.ok) throw new Error(departmentData.message || 'Could not load departments.');
      if (!employeeResponse.ok) throw new Error(employeeData.message || 'Could not load employees.');
      if (!peopleResponse.ok) throw new Error(peopleData.message || 'Could not load team lead options.');
      setDepartments(departmentData.departments || []); setEmployees(employeeData.employees || []); setLeadCandidates(peopleData.people || []);
    } catch (loadError) { setError(loadError.message || 'Unable to connect to the admin API.'); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);

  const shownDepartments = useMemo(() => departments.filter(department => {
    const matchesStatus = statusFilter === 'all' || (statusFilter === 'active' ? department.active !== false : department.active === false);
    const query = search.trim().toLowerCase();
    return matchesStatus && (!query || [department.id, department.name, department.description, department.teamLeadName].some(value => String(value || '').toLowerCase().includes(query)));
  }), [departments, search, statusFilter]);
  const membersFor = departmentId => employees.filter(employee => employee.departmentId === departmentId);
  function openCreate(name = '') { const suggestedLead = name.trim().toLowerCase() === 'fullstack' ? leadCandidates.find(person => person.emailUser?.toLowerCase() === 'gitakumari') : null; setEditing(null); setForm({ ...blankForm, name, teamLeadId: suggestedLead?.id || '' }); setFormError(''); setFormOpen(true); setViewing(null); }
  function openEdit(department) {
    setEditing(department); setForm({ name: department.name || '', description: department.description || '', teamLeadId: department.teamLeadId || '', employeeIds: membersFor(department.id).map(employee => employee.id), status: department.active === false ? 'deactivated' : 'active' });
    setFormError(''); setFormOpen(true); setViewing(null);
  }
  function update(key, value) {
    setForm(current => {
      if (key === 'name' && value.trim().toLowerCase() === 'fullstack' && !current.teamLeadId) {
        const gita = leadCandidates.find(person => person.emailUser?.toLowerCase() === 'gitakumari');
        if (gita) return { ...current, name: value, teamLeadId: gita.id };
      }
      return { ...current, [key]: value };
    });
  }
  function departmentLeadName(department) { const person = leadCandidates.find(candidate => candidate.id === department.teamLeadId); return person ? displayPersonName(person) : department.teamLeadName; }
  async function save(event) {
    event.preventDefault(); setSaving(true); setFormError('');
    try {
      const endpoint = editing ? `departments/${encodeURIComponent(editing.id)}` : 'departments';
      const response = await fetch(apiUrl(endpoint), { method: editing ? 'PUT' : 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.message || 'Could not save department details.');
      setFormOpen(false); await load();
    } catch (saveError) { setFormError(saveError.message || 'Unable to save department.'); }
    finally { setSaving(false); }
  }
  async function toggleStatus(department) {
    const active = department.active === false;
    if (!window.confirm(`Do you want to ${active ? 'activate' : 'deactivate'} ${department.name}?`)) return;
    try {
      const response = await fetch(apiUrl(`departments/${encodeURIComponent(department.id)}`), { method: 'PATCH', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ active }) });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.message || 'Could not update department status.');
      await load();
    } catch (statusError) { setError(statusError.message || 'Unable to update department status.'); }
  }
  function changeMembers(event) { update('employeeIds', Array.from(event.target.selectedOptions, option => option.value)); }

  return <div className="admin-module department-module">
    <div className="module-heading"><div className="module-title-icon"><Building2 size={20}/></div><div><h1>Departments</h1><p>Create departments, assign leaders, and manage department members.</p></div><button className="new-project-button" onClick={() => openCreate()}><Plus size={17}/> Create Department</button></div>
    {error && <div className="module-alert" role="alert">{error}</div>}
    <section className="panel department-panel"><div className="department-toolbar"><div><h2>All Departments</h2><p>{shownDepartments.length} department{shownDepartments.length === 1 ? '' : 's'}</p></div><div className="department-filters"><label className="employee-search"><Search size={15}/><input aria-label="Search departments" value={search} onChange={event => setSearch(event.target.value)} placeholder="Search departments"/></label><select aria-label="Filter department status" value={statusFilter} onChange={event => setStatusFilter(event.target.value)}><option value="all">All statuses</option><option value="active">Active</option><option value="deactivated">Deactivated</option></select></div></div>
      {loading ? <div className="employee-empty">Loading departments…</div> : shownDepartments.length ? <div className="department-table-wrap"><table className="department-table"><thead><tr><th>DEPARTMENT</th><th>DEPARTMENT ID</th><th>TEAM LEAD</th><th>EMPLOYEES</th><th>CREATED</th><th>STATUS</th><th>ACTIONS</th></tr></thead><tbody>{shownDepartments.map(department => <tr key={department.id}><td><span className="department-name-cell"><Building2 size={16}/><span><strong>{department.name}</strong><small>{department.description || 'No description'}</small></span></span></td><td className="department-id-cell">{department.id}</td><td>{departmentLeadName(department) || 'Unassigned'}</td><td><span className="department-member-count"><Users size={14}/>{department.employeeCount || 0}</span></td><td>{department.createdAt ? new Date(department.createdAt).toLocaleDateString() : '—'}</td><td><span className={`employee-status-pill ${department.active === false ? 'deactivated' : 'active'}`}>{department.active === false ? 'Deactivated' : 'Active'}</span></td><td><div className="employee-actions"><button title="View department details" aria-label={`View ${department.name}`} onClick={() => setViewing(department)}><Eye size={15}/></button><button title="Edit department" aria-label={`Edit ${department.name}`} onClick={() => openEdit(department)}><Pencil size={15}/></button><button title={department.active === false ? 'Activate department' : 'Deactivate department'} aria-label={`${department.active === false ? 'Activate' : 'Deactivate'} ${department.name}`} onClick={() => toggleStatus(department)}>{department.active === false ? <UserRoundCheck size={15}/> : <UserRound size={15}/>}</button></div></td></tr>)}</tbody></table></div> : <div className="department-empty"><Building2 size={25}/><strong>No departments found</strong><span>Create a department or adjust your search and filters.</span><button className="new-project-button" onClick={() => openCreate()}><Plus size={15}/> Create Department</button><div className="department-examples">{exampleDepartments.map(name => <button key={name} onClick={() => openCreate(name)}>{name}</button>)}</div></div>}
    </section>

    {formOpen && <div className="modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) setFormOpen(false); }}><section className="admin-modal department-modal" role="dialog" aria-modal="true" aria-labelledby="department-form-title"><div className="modal-heading"><div><h2 id="department-form-title">{editing ? 'Edit department' : 'Create department'}</h2><p>Set department details and assign its people.</p></div><button className="more-button" onClick={() => setFormOpen(false)} aria-label="Close dialog"><X size={18}/></button></div>
      <form className="admin-form department-form" onSubmit={save}><label>Department name<input required list="example-department-names" value={form.name} onChange={event => update('name', event.target.value)} placeholder="e.g. fullstack"/><datalist id="example-department-names">{exampleDepartments.map(name => <option key={name} value={name}/>)}</datalist></label><label>Department description<textarea rows="3" value={form.description} onChange={event => update('description', event.target.value)} placeholder="Describe this department’s responsibilities"/></label><label>Team lead<select value={form.teamLeadId} onChange={event => update('teamLeadId', event.target.value)}><option value="">Unassigned</option>{leadCandidates.map(person => <option key={person.id} value={person.id}>{displayPersonName(person)} · {person.employeeId || person.role}</option>)}</select>{form.name.trim().toLowerCase() === 'fullstack' && form.teamLeadId && <small>Gita Kumari is selected as the Fullstack team lead.</small>}</label><label className="department-member-picker">Department members<select multiple value={form.employeeIds} onChange={changeMembers}>{employees.map(employee => <option key={employee.id} value={employee.id}>{employee.name} · {employee.department || 'Unassigned'}</option>)}</select><small>Use Ctrl or Command to select multiple employees. Selecting a new department transfers them from their current department.</small></label><label>Status<select value={form.status} onChange={event => update('status', event.target.value)}><option value="active">Active</option><option value="deactivated">Deactivated</option></select></label>
        {formError && <div className="notice error">{formError}</div>}<div className="modal-actions"><button type="button" className="cancel-button" onClick={() => setFormOpen(false)}>Cancel</button><button className="new-project-button" type="submit" disabled={saving}>{saving ? 'Saving…' : editing ? 'Save changes' : 'Create Department'}</button></div>
      </form></section></div>}

    {viewing && <div className="modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) setViewing(null); }}><section className="admin-modal department-details-modal" role="dialog" aria-modal="true" aria-labelledby="department-details-title"><button className="more-button department-details-close" onClick={() => setViewing(null)} aria-label="Close details"><X size={18}/></button><div className="department-details-heading"><span><Building2 size={21}/></span><div><div className="today-label">DEPARTMENT DETAILS</div><h2 id="department-details-title">{viewing.name}</h2></div><span className={`employee-status-pill ${viewing.active === false ? 'deactivated' : 'active'}`}>{viewing.active === false ? 'Deactivated' : 'Active'}</span></div><p className="department-description-detail">{viewing.description || 'No department description has been added.'}</p><div className="department-info-grid"><Detail label="Department ID" value={viewing.id}/><Detail label="Team lead" value={departmentLeadName(viewing)}/><Detail label="Number of employees" value={viewing.employeeCount ?? membersFor(viewing.id).length}/><Detail label="Created" value={viewing.createdAt ? new Date(viewing.createdAt).toLocaleDateString() : ''}/></div><h3 className="department-members-title">Department members</h3>{membersFor(viewing.id).length ? <div className="department-members-list">{membersFor(viewing.id).map(employee => <div className="department-member-row" key={employee.id}><span className="department-member-avatar">{employee.name?.[0]?.toUpperCase() || '?'}</span><span><strong>{employee.name}</strong><small>{employee.title || employee.role} · {employee.email}</small></span><button onClick={() => openEdit(viewing)}>Transfer / edit</button></div>)}</div> : <div className="department-no-members">No employees assigned to this department.</div>}<div className="modal-actions"><button className="cancel-button" onClick={() => setViewing(null)}>Close</button><button className="new-project-button" onClick={() => openEdit(viewing)}><Pencil size={14}/> Edit department</button></div></section></div>}
  </div>;
}

function Detail({ label, value }) { return <div className="department-info-item"><span>{label}</span><strong>{value || '—'}</strong></div>; }
function displayPersonName(person) { return person.emailUser?.toLowerCase() === 'gitakumari' ? 'Gita Kumari' : person.name; }
