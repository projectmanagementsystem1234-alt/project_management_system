import React, { useEffect, useState } from 'react';
import { Activity, ArrowRight, Building2, CalendarDays, CheckCircle2, ClipboardList, FolderKanban, Plus, UsersRound } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const apiUrl = `${import.meta.env.VITE_API_URL || ''}/api/admin/dashboard`;
const emptyDashboard = {
  employees: { total: 0, active: 0, inactive: 0 }, departments: { total: 0, performance: [] },
  projects: { total: 0, planning: 0, ongoing: 0, completed: 0 }, tasks: { pending: 0, inProgress: 0, completed: 0, overdue: 0 },
  employeePerformance: [], recentActivities: [], upcomingDeadlines: [],
};

export default function Dashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState(emptyDashboard);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetch(apiUrl, { credentials: 'include' }).then(async response => {
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.message || 'Could not load dashboard data.');
      if (active) setData({ ...emptyDashboard, ...payload });
    }).catch(requestError => { if (active) setError(requestError.message || 'Unable to load dashboard data.'); })
      .finally(() => { if (active) setBusy(false); });
    return () => { active = false; };
  }, []);

  const dateLabel = value => value ? new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(value)) : 'No date';
  const timeLabel = value => {
    if (!value) return '';
    const minutes = Math.max(1, Math.floor((Date.now() - new Date(value).getTime()) / 60000));
    if (minutes < 60) return `${minutes} min ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hr${hours === 1 ? '' : 's'} ago`;
    const days = Math.floor(hours / 24);
    return `${days} day${days === 1 ? '' : 's'} ago`;
  };

  return <div className="dashboard-content admin-overview">
    <div className="welcome-row"><div><div className="today-label">ADMIN PANEL</div><h1>Organization dashboard</h1><p>Company overview, performance, and upcoming work.</p></div><button className="new-project-button" onClick={() => navigate('/admin/projects?new=1')}><Plus size={17}/> New project</button></div>
    {error && <div className="module-alert" role="alert">{error}</div>}
    {busy ? <div className="overview-loading">Loading workspace overview…</div> : <>
      <section className="overview-widget-grid" aria-label="Organization overview">
        <OverviewWidget title="Employee Overview" icon={UsersRound} accent="blue" action={() => navigate('/admin/employees')}>
          <Metric label="Total employees" value={data.employees.total}/><Metric label="Active" value={data.employees.active} tone="good"/><Metric label="Inactive" value={data.employees.inactive} tone="muted"/>
        </OverviewWidget>
        <OverviewWidget title="Project Overview" icon={FolderKanban} accent="purple" action={() => navigate('/admin/projects')}>
          <Metric label="Total projects" value={data.projects.total}/><Metric label="Planning" value={data.projects.planning}/><Metric label="Ongoing" value={data.projects.ongoing} tone="blue"/><Metric label="Completed" value={data.projects.completed} tone="good"/>
        </OverviewWidget>
        <OverviewWidget title="Task Overview" icon={ClipboardList} accent="teal" action={() => navigate('/admin/tasks')}>
          <Metric label="Pending" value={data.tasks.pending}/><Metric label="In progress" value={data.tasks.inProgress} tone="blue"/><Metric label="Completed" value={data.tasks.completed} tone="good"/><Metric label="Overdue" value={data.tasks.overdue} tone="danger"/>
        </OverviewWidget>
      </section>
      <section className="overview-detail-grid">
        <article className="panel overview-panel performance-panel"><PanelTitle icon={Activity} title="Employee performance" subtitle="Completed tasks divided by assigned tasks"/>
          {data.employeePerformance.length ? <div className="performance-list">{data.employeePerformance.map(employee => <PerformanceRow key={employee.id} name={employee.name} meta={`${employee.department} · ${employee.completed}/${employee.assigned} tasks`} value={employee.productivity}/>)}</div> : <EmptyState text="Performance will appear when employees have assigned tasks."/>}
        </article>
        <article className="panel overview-panel department-performance-panel"><PanelTitle icon={Building2} title="Department performance" subtitle={`${data.departments.total} departments in the workspace`}/>
          {data.departments.performance.length ? <div className="department-performance-list">{data.departments.performance.map(department => <div className="department-performance-row" key={department.name}><div className="department-performance-heading"><strong>{department.name}</strong><span>{department.productivity}%</span></div><div className="overview-progress"><i style={{ width: `${department.productivity}%` }}/></div><small>{department.employees} employees · {department.completed}/{department.assigned} tasks completed</small></div>)}</div> : <EmptyState text="Create departments and assign employee tasks to see performance."/>}
        </article>
        <article className="panel overview-panel"><PanelTitle icon={Activity} title="Recent activities" subtitle="Latest workspace updates" actionLabel="View notifications" onAction={() => navigate('/admin/notifications')}/>
          {data.recentActivities.length ? <div className="recent-activity-list">{data.recentActivities.map(activity => <div className="recent-activity-row" key={activity.id}><span className="recent-activity-icon"><Activity size={15}/></span><div><strong>{activity.title}</strong><p>{activity.message}</p><small>{timeLabel(activity.createdAt)}</small></div></div>)}</div> : <EmptyState text="No recent activity has been recorded."/>}
        </article>
        <article className="panel overview-panel"><PanelTitle icon={CalendarDays} title="Upcoming project deadlines" subtitle="Projects due next" actionLabel="View projects" onAction={() => navigate('/admin/projects')}/>
          {data.upcomingDeadlines.length ? <div className="deadline-list">{data.upcomingDeadlines.map(project => <div className="deadline-row" key={project.id}><span className="deadline-icon"><CalendarDays size={16}/></span><div><strong>{project.title}</strong><small>{project.code || 'Project'} · {project.status?.replaceAll('-', ' ') || 'Active'}</small></div><time>{dateLabel(project.dueDate)}</time></div>)}</div> : <EmptyState text="No upcoming project deadlines."/>}
        </article>
      </section>
    </>}
    <div className="dashboard-footnote"><CheckCircle2 size={14}/> Organization overview <span>Live workspace data</span></div>
  </div>;
}

function OverviewWidget({ title, icon: Icon, accent, action, children }) {
  return <article className="panel overview-widget"><header><span className={`overview-widget-icon ${accent}`}><Icon size={18}/></span><h2>{title}</h2><button className="overview-widget-link" onClick={action} aria-label={`View ${title.toLowerCase()}`}><ArrowRight size={16}/></button></header><div className="overview-metrics">{children}</div></article>;
}
function Metric({ label, value, tone }) { return <div className="overview-metric"><span>{label}</span><strong className={tone || ''}>{value ?? 0}</strong></div>; }
function PanelTitle({ icon: Icon, title, subtitle, actionLabel, onAction }) { return <header className="overview-panel-heading"><div className="overview-panel-heading-icon"><Icon size={17}/></div><div><h2>{title}</h2><p>{subtitle}</p></div>{onAction && <button className="view-all" onClick={onAction}>{actionLabel}<ArrowRight size={14}/></button>}</header>; }
function PerformanceRow({ name, meta, value }) { return <div className="performance-row"><div className="performance-row-heading"><span><strong>{name}</strong><small>{meta}</small></span><b>{value}%</b></div><div className="overview-progress"><i style={{ width: `${value}%` }}/></div></div>; }
function EmptyState({ text }) { return <div className="overview-empty">{text}</div>; }
