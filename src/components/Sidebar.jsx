import './Sidebar.css'

export default function Sidebar({
  activeTab,
  activityCount,
  inProgressCount,
  onSignOut,
  onTabChange,
  upcomingDeadlineCount,
}) {
  return (
    <aside aria-label="Employee navigation" className="employee-nav-sidebar">
      <p className="employee-sidebar-title">Employee Panel</p>
      <nav aria-label="Dashboard sections" className="employee-sidebar-nav">
        <button
          aria-current={activeTab === 'dashboard' ? 'page' : undefined}
          className={activeTab === 'dashboard' ? 'active' : ''}
          onClick={() => onTabChange('dashboard')}
          type="button"
        >
          <span aria-hidden="true">▦</span> Dashboard
        </button>
        <button
          aria-current={activeTab === 'tasks' ? 'page' : undefined}
          className={activeTab === 'tasks' ? 'active' : ''}
          onClick={() => onTabChange('tasks')}
          type="button"
        >
          <span aria-hidden="true">☷</span> My Tasks
        </button>
        <button
          aria-current={activeTab === 'projects' ? 'page' : undefined}
          className={activeTab === 'projects' ? 'active' : ''}
          onClick={() => onTabChange('projects')}
          type="button"
        >
          <span aria-hidden="true">▣</span> My Projects
        </button>
        <button
          aria-current={activeTab === 'deadlines' ? 'page' : undefined}
          className={activeTab === 'deadlines' ? 'active' : ''}
          onClick={() => onTabChange('deadlines')}
          type="button"
        >
          <span aria-hidden="true">◷</span> Deadlines
        </button>
        <button
          aria-current={activeTab === 'history' ? 'page' : undefined}
          className={activeTab === 'history' ? 'active' : ''}
          onClick={() => onTabChange('history')}
          type="button"
        >
          <span aria-hidden="true">↻</span> Task History
          {activityCount > 0 && <span className="sidebar-count">{activityCount}</span>}
        </button>
      </nav>
      <section aria-label="Workspace overview" className="employee-sidebar-overview">
        <p>Workspace overview</p>
        <button onClick={() => onTabChange('tasks')} type="button">
          <span>In progress</span>
          <strong>{inProgressCount}</strong>
        </button>
        <button onClick={() => onTabChange('deadlines')} type="button">
          <span>Upcoming deadlines</span>
          <strong>{upcomingDeadlineCount}</strong>
        </button>
      </section>
      <div className="employee-sidebar-bottom">
        <button className="sidebar-sign-out" onClick={onSignOut} type="button">
          <span aria-hidden="true">↪</span> Sign out
        </button>
      </div>
    </aside>
  )
}
