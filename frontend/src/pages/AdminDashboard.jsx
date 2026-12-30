import React, { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Bell, Building2, CircleHelp, ClipboardList, FileBarChart2, FolderKanban, LayoutDashboard, LogOut, Settings, Shield, Users, X } from 'lucide-react';
import BrandLogo from '../components/auth/BrandLogo.jsx';

const authApi = (path) => `${import.meta.env.VITE_API_URL || ''}/api/auth/${path}`;
const navItems = [
  { label: 'Dashboard', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Employee Management', to: '/admin/employees', icon: Users },
  { label: 'Departments', to: '/admin/departments', icon: Building2 },
  { label: 'All Projects', to: '/admin/projects', icon: FolderKanban },
  { label: 'All Tasks', to: '/admin/tasks', icon: ClipboardList },
  { label: 'Roles & Permissions', to: '/admin/roles-permissions', icon: Shield },
  { label: 'Notifications', to: '/admin/notifications', icon: Bell },
  { label: 'Reports & Analytics', to: '/admin/reports-analytics', icon: FileBarChart2 },
  { label: 'Settings', to: '/admin/settings', icon: Settings },
];

export default function AdminDashboard() {
  const [user, setUser] = useState(null); const [checking, setChecking] = useState(true);
  const [profileOpen, setProfileOpen] = useState(false);
  const navigate = useNavigate(); const location = useLocation();
  useEffect(() => {
    let active = true;
    fetch(authApi('me'), { credentials: 'include' }).then(async response => {
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || 'Please sign in to continue.');
      const currentUser = data.user || data;
      if (String(currentUser.role || '').toLowerCase() !== 'admin') throw new Error('This dashboard is only available to administrators.');
      if (active) setUser(currentUser);
    }).catch(() => { if (active) navigate('/', { replace: true }); }).finally(() => { if (active) setChecking(false); });
    return () => { active = false; };
  }, [navigate]);
  async function logout() {
    try { await fetch(authApi('logout'), { method: 'POST', credentials: 'include' }); } finally { navigate('/', { replace: true }); }
  }
  if (checking || !user) return <main className="dashboard-loading"><div className="loading-spinner"/><p>Checking your secure session…</p></main>;
  const name = user.name || user.fullName || user.email?.split('@')[0] || 'Administrator';
  const title = navItems.find(item => item.end ? location.pathname === item.to : location.pathname.startsWith(item.to))?.label || 'Admin Panel';
  return <main className="dashboard-layout">
    <aside className="dashboard-sidebar"><NavLink to="/admin" className="dashboard-brand"><span className="dashboard-logo-tile"><BrandLogo iconOnly/></span><span>Manage<strong>Flow</strong></span></NavLink>
      <div className="sidebar-section-label">ADMIN PANEL</div><nav className="dashboard-nav">{navItems.map(({ label, to, icon: Icon, end }) => <NavLink key={to} to={to} end={end} title={label}><Icon size={18}/><span>{label}</span></NavLink>)}</nav>
      <div className="sidebar-bottom"><div className="help-card"><span className="help-icon"><CircleHelp size={17}/></span><strong>Need a hand?</strong><span>Visit our help center</span><a href="#help">Get support</a></div><button className="sidebar-logout" onClick={logout}><LogOut size={17}/>Log out</button></div>
    </aside>
    <section className="dashboard-main"><header className="dashboard-topbar"><div className="breadcrumb">Admin Panel <span>/</span> {title}</div><div className="topbar-actions"><button className="icon-action notification-button" aria-label="Open notifications" title="Notifications" onClick={() => navigate('/admin/notifications')}><Bell size={19}/><i/></button><div className="topbar-divider"/><button className="profile-button profile-trigger" onClick={() => setProfileOpen(true)} aria-label="Open administrator profile"><span className="avatar">{name.slice(0, 1).toUpperCase()}</span><span className="profile-info"><strong>{name}</strong><small>Administrator</small></span></button></div></header>
      {profileOpen && <div className="profile-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) setProfileOpen(false); }}><section className="profile-modal" role="dialog" aria-modal="true" aria-labelledby="profile-title"><button className="profile-close" aria-label="Close profile" onClick={() => setProfileOpen(false)}><X size={18}/></button><span className="profile-avatar-large">{name.slice(0, 1).toUpperCase()}</span><div className="profile-role-pill">ADMINISTRATOR</div><h2 id="profile-title">{name}</h2><p>{user.email}</p><div className="profile-detail"><span>Account role</span><strong>Administrator</strong></div><div className="profile-detail"><span>Account status</span><strong className="profile-active">Active</strong></div><button className="profile-done" onClick={() => setProfileOpen(false)}>Close profile</button></section></div>}
      <Outlet context={{ user }}/>
    </section>
  </main>;
}
