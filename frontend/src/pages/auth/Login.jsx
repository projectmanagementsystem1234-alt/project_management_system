import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react';
import BrandLogo from '../../components/auth/BrandLogo.jsx';
import FormField from '../../components/auth/FormField.jsx';

const apiUrl = (path) => `${import.meta.env.VITE_API_URL || ''}/api/auth/${path}`;
export default function Login() {
  const [email, setEmail] = useState(''); const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false); const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false); const [error, setError] = useState(''); const navigate = useNavigate();
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const response = await fetch(apiUrl('login'), { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: email.trim(), password, rememberMe: remember }) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || 'We couldn’t sign you in. Check your details and try again.');
      const role = String(data.user?.role || data.role || '').toLowerCase();
      navigate(data.redirectUrl || ({ admin: '/admin', manager: '/workspace', member: '/workspace', user: '/workspace' }[role] || '/workspace'), { replace: true });
    } catch (err) { setError(err.message || 'Unable to connect. Please try again.'); } finally { setBusy(false); }
  }
  return <AuthFrame><h1 className="login-title">Welcome Back!</h1><p className="subtitle login-subtitle">Sign in to your ManageFlow workspace</p>
    {error && <div className="notice error" role="alert">{error}</div>}
    <form className="login-form" onSubmit={submit}><FormField id="email" label="Email Address" icon={Mail} type="email" autoComplete="email" placeholder="Enter your email" value={email} onChange={e => setEmail(e.target.value)}/>
      <div className="label-row"><label className="field-label" htmlFor="password">Password</label></div>
      <FormField id="password" label="" icon={LockKeyhole} type={visible ? 'text' : 'password'} autoComplete="current-password" placeholder="Enter your password" value={password} onChange={e => setPassword(e.target.value)} trailing={<button type="button" className="eye-button" onClick={() => setVisible(v => !v)} aria-label={visible ? 'Hide password' : 'Show password'}>{visible ? <EyeOff size={18}/> : <Eye size={18}/>}</button>}/>
      <div className="form-options"><label className="remember"><input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)}/><span className="checkmark"/>Remember me</label><Link className="text-link" to="/forgot-password">Forgot password?</Link></div>
      <button className="primary-button" type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Login'}<ArrowRight size={18}/></button>
    </form><div className="login-divider"><span>OR</span></div><p className="login-access">Need a workspace account? Contact your administrator.</p>
  </AuthFrame>;
}

export function AuthFrame({ children }) {
  return <main className="page-shell"><section className="auth-card" aria-label="ManageFlow account access"><aside className="brand-panel"><BrandLogo/></aside><section className="form-panel"><div className="mobile-brand"><BrandLogo/></div>{children}</section></section></main>;
}
