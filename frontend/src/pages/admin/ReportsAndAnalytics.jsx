import React, { useEffect, useMemo, useState } from 'react';
import { BarChart3, Download, FileSpreadsheet, FileText, Users, Building2, FolderKanban, ClipboardList, TrendingUp } from 'lucide-react';

const apiUrl = `${import.meta.env.VITE_API_URL || ''}/api/admin/reports`;
const sections = [
  ['employees', 'Employee Reports', Users], ['departments', 'Department Reports', Building2], ['projects', 'Project Reports', FolderKanban],
  ['tasks', 'Task Reports', ClipboardList], ['performance', 'Performance Reports', TrendingUp], ['attendance', 'Attendance Reports', BarChart3],
];
const blank = { employees: [], departments: [], projects: [], tasks: [], performance: [], attendanceEnabled: false };
export default function ReportsAndAnalytics() {
  const [report, setReport] = useState('employees'); const [data, setData] = useState(blank); const [departments, setDepartments] = useState([]); const [employees, setEmployees] = useState([]);
  const [from, setFrom] = useState(''); const [to, setTo] = useState(''); const [departmentId, setDepartmentId] = useState(''); const [employeeId, setEmployeeId] = useState('');
  const [loading, setLoading] = useState(true); const [error, setError] = useState(''); const [generatedAt, setGeneratedAt] = useState(null);
  async function load() {
    setLoading(true); setError('');
    try {
      const params = new URLSearchParams(); if (from) params.set('from', from); if (to) params.set('to', to); if (departmentId) params.set('departmentId', departmentId); if (employeeId) params.set('employeeId', employeeId);
      const [reportResponse, departmentResponse, employeeResponse] = await Promise.all([fetch(`${apiUrl}?${params}`, { credentials: 'include' }), fetch(`${import.meta.env.VITE_API_URL || ''}/api/admin/departments`, { credentials: 'include' }), fetch(`${import.meta.env.VITE_API_URL || ''}/api/admin/employees`, { credentials: 'include' })]);
      const [reportData, departmentData, employeeData] = await Promise.all([reportResponse.json().catch(() => ({})), departmentResponse.json().catch(() => ({})), employeeResponse.json().catch(() => ({}))]);
      if (!reportResponse.ok) throw new Error(reportData.message || 'Could not load reports.'); if (!departmentResponse.ok) throw new Error(departmentData.message || 'Could not load departments.'); if (!employeeResponse.ok) throw new Error(employeeData.message || 'Could not load employees.');
      setData({ ...blank, ...reportData }); setDepartments(departmentData.departments || []); setEmployees(employeeData.employees || []);
    } catch (err) { setError(err.message || 'Unable to load reports.'); } finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  const records = data[report] || [];
  const columns = useMemo(() => {
    if (report === 'employees') return [['Employee', 'name'], ['Department', 'department'], ['Role', 'role'], ['Status', 'status'], ['Joined', 'joiningDate']];
    if (report === 'departments') return [['Department', 'name'], ['Employees', 'employees'], ['Active', 'active'], ['Inactive', 'inactive'], ['Projects', 'projects'], ['Tasks', 'tasks']];
    if (report === 'projects') return [['Project', 'name'], ['Department', 'department'], ['Status', 'status'], ['Progress', 'progress'], ['Due date', 'dueDate'], ['Delay', 'delayDays']];
    if (report === 'tasks') return [['Task', 'name'], ['Project', 'project'], ['Department', 'department'], ['Employee', 'employee'], ['Status', 'status'], ['Due date', 'dueDate']];
    return [['Employee', 'name'], ['Department', 'department'], ['Assigned tasks', 'assigned'], ['Completed', 'completed'], ['Completion', 'productivity']];
  }, [report]);
  const title = sections.find(item => item[0] === report)?.[1] || 'Reports';
  function cell(record, key) { const value = record[key]; if (value == null || value === '') return '—'; if (['joiningDate', 'dueDate'].includes(key)) return new Date(value).toLocaleDateString(); if (key === 'productivity' || key === 'progress') return `${value}%`; if (key === 'delayDays') return value > 0 ? `${value} days` : '—'; return value; }
  function generate() { setGeneratedAt(new Date()); load(); }
  function exportExcel() {
    const rows = [columns.map(([label]) => label), ...records.map(record => columns.map(([, key]) => cell(record, key)))];
    const csv = rows.map(row => row.map(value => `"${String(value).replaceAll('"', '""')}"`).join(',')).join('\r\n');
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' }); const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = `${report}-report.csv`; link.click(); URL.revokeObjectURL(url);
  }
  function exportPdf() { window.print(); }
  const stats = report === 'employees' ? [['Total employees', records.length], ['Active', records.filter(item => item.status === 'Active').length], ['Inactive', records.filter(item => item.status !== 'Active').length]]
    : report === 'projects' ? [['Projects', records.length], ['Completed', records.filter(item => item.status === 'Completed').length], ['Delayed', records.filter(item => item.delayDays > 0).length]]
      : report === 'tasks' ? [['Tasks', records.length], ['Completed', records.filter(item => item.status === 'Completed').length], ['Pending', records.filter(item => item.status !== 'Completed').length]]
        : report === 'departments' ? [['Departments', records.length], ['Employees', records.reduce((sum, item) => sum + item.employees, 0)], ['Projects', records.reduce((sum, item) => sum + item.projects, 0)]]
          : [['Employees', records.length], ['Tasks assigned', records.reduce((sum, item) => sum + item.assigned, 0)], ['Tasks completed', records.reduce((sum, item) => sum + item.completed, 0)]];
  return <div className="admin-module reports-module">
    <div className="module-heading"><div className="module-title-icon"><BarChart3 size={20}/></div><div><div className="today-label">ADMIN PANEL</div><h1>Reports &amp; Analytics</h1><p>Explore company-wide workforce, project, and task performance.</p></div><div className="report-export-actions"><button className="cancel-button" onClick={exportExcel}><FileSpreadsheet size={15}/> Export Excel</button><button className="new-project-button" onClick={exportPdf}><FileText size={15}/> Export PDF</button></div></div>
    {error && <div className="module-alert" role="alert">{error}</div>}
    <section className="report-tabs" aria-label="Report types">{sections.map(([key, label, Icon]) => <button key={key} className={report === key ? 'active' : ''} onClick={() => setReport(key)}><Icon size={15}/>{label}</button>)}</section>
    {report === 'attendance' ? <section className="panel report-unavailable"><BarChart3 size={28}/><h2>Attendance data isn’t enabled</h2><p>This workspace has no attendance records or attendance tracking model yet.</p></section> : <>
      <section className="panel report-filter-panel"><div className="report-filter-grid"><label>From date<input type="date" value={from} onChange={event => setFrom(event.target.value)}/></label><label>To date<input type="date" value={to} onChange={event => setTo(event.target.value)}/></label><label>Department<select value={departmentId} onChange={event => setDepartmentId(event.target.value)}><option value="">All departments</option>{departments.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label><label>Employee<select value={employeeId} onChange={event => setEmployeeId(event.target.value)}><option value="">All employees</option>{employees.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label><button className="new-project-button" onClick={generate} disabled={loading}>{loading ? 'Generating…' : 'Generate report'}</button></div></section>
      <section className="report-stat-grid">{stats.map(([label, value]) => <article className="report-stat-card" key={label}><span>{label}</span><strong>{loading ? '—' : value}</strong></article>)}</section>
      <section className="panel report-results"><div className="report-results-heading"><div><h2>{title}</h2><p>{records.length} record{records.length === 1 ? '' : 's'}{generatedAt ? ` · Generated ${generatedAt.toLocaleTimeString()}` : ''}</p></div><button className="cancel-button" onClick={exportExcel}><Download size={14}/> Export</button></div>
        {loading ? <div className="employee-empty">Generating report…</div> : records.length ? <><ReportChart report={report} records={records}/><div className="report-table-wrap"><table className="report-table"><thead><tr>{columns.map(([label]) => <th key={label}>{label}</th>)}</tr></thead><tbody>{records.map((record, index) => <tr key={record.id || index}>{columns.map(([label, key]) => <td key={label}>{cell(record, key)}</td>)}</tr>)}</tbody></table></div></> : <div className="employee-empty">No records match these filters.</div>}
      </section>
    </>}
  </div>;
}

function ReportChart({ report, records }) {
  if (report === 'performance') return <div className="report-chart"><h3>Employee productivity</h3>{records.slice(0, 8).map(item => <div className="report-bar-row" key={item.id}><span>{item.name}</span><i><b style={{ width: `${Math.max(0, Math.min(100, item.productivity))}%` }}/></i><strong>{item.productivity}%</strong></div>)}</div>;
  if (report === 'departments') return <div className="report-chart"><h3>Employees by department</h3>{records.map(item => <div className="report-bar-row" key={item.id}><span>{item.name}</span><i><b style={{ width: `${records.length ? Math.max(5, item.employees / Math.max(...records.map(entry => entry.employees), 1) * 100) : 0}%` }}/></i><strong>{item.employees}</strong></div>)}</div>;
  if (report === 'projects') return <div className="report-chart report-mini-stats"><span>Completed <strong>{records.filter(item => item.status === 'Completed').length}</strong></span><span>In progress <strong>{records.filter(item => item.status !== 'Completed').length}</strong></span><span>Delayed <strong>{records.filter(item => item.delayDays > 0).length}</strong></span></div>;
  return <div className="report-chart report-mini-stats"><span>Completed <strong>{records.filter(item => item.status === 'Completed').length}</strong></span><span>Pending <strong>{records.filter(item => item.status !== 'Completed').length}</strong></span><span>Total <strong>{records.length}</strong></span></div>;
}
