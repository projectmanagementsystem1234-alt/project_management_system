import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Login from './pages/auth/Login.jsx';
import ForgotPassword from './pages/auth/ForgotPassword.jsx';
import ResetPassword from './pages/auth/ResetPassword.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import Dashboard from './pages/admin/Dashboard.jsx';
import EmployeeManagement from './pages/admin/EmployeeManagement.jsx';
import Departments from './pages/admin/Departments.jsx';
import AllProjects from './pages/admin/AllProjects.jsx';
import AllTasks from './pages/admin/AllTasks.jsx';
import RolesAndPermissions from './pages/admin/RolesAndPermissions.jsx';
import Notifications from './pages/admin/Notifications.jsx';
import ReportsAndAnalytics from './pages/admin/ReportsAndAnalytics.jsx';
import Settings from './pages/admin/Settings.jsx';

export default function App() {
  return <Routes>
    <Route path="/" element={<Login/>}/>
    <Route path="/login" element={<Navigate to="/" replace/>}/>
    <Route path="/forgot-password" element={<ForgotPassword/>}/>
    <Route path="/reset-password" element={<ResetPassword/>}/>
    <Route path="/admin" element={<AdminDashboard/>}>
      <Route index element={<Dashboard/>}/>
      <Route path="employees" element={<EmployeeManagement/>}/>
      <Route path="departments" element={<Departments/>}/>
      <Route path="projects" element={<AllProjects/>}/>
      <Route path="tasks" element={<AllTasks/>}/>
      <Route path="roles-permissions" element={<RolesAndPermissions/>}/>
      <Route path="notifications" element={<Notifications/>}/>
      <Route path="reports-analytics" element={<ReportsAndAnalytics/>}/>
      <Route path="settings" element={<Settings/>}/>
    </Route>
    <Route path="*" element={<Navigate to="/" replace/>}/>
  </Routes>;
}
