import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, LockKeyhole, ShieldCheck } from 'lucide-react';
import FormField from '../../components/auth/FormField.jsx';
import { AuthFrame } from './Login.jsx';

export default function ResetPassword() {
  const [searchParams] = useSearchParams(); const token = searchParams.get('token') || '';
  const [password, setPassword] = useState(''); const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false); const [notice, setNotice] = useState(null);
  async function submit(event) {
    event.preventDefault(); setNotice(null);
    if (password !== confirmPassword) { setNotice({ type: 'error', text: 'Your passwords do not match.' }); return; }
    if (password.length < 10) { setNotice({ type: 'error', text: 'Choose a password with at least 10 characters.' }); return; }
    if (!token) { setNotice({ type: 'error', text: 'This reset link is missing its token. Request a new password reset link.' }); return; }
    setBusy(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || ''}/api/auth/reset-password/${encodeURIComponent(token)}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password }) });
      const data = await response.json().catch(() => ({})); if (!response.ok) throw new Error(data.message || 'Unable to reset your password.');
      setNotice({ type: 'success', text: data.message || 'Password reset. You can sign in now.' });
    } catch (error) { setNotice({ type: 'error', text: error.message || 'Unable to connect. Please try again.' }); }
    finally { setBusy(false); }
  }
  return <AuthFrame><div className="reset-icon"><LockKeyhole size={23}/></div><div className="eyebrow"><span className="eyebrow-line"/>ACCOUNT RECOVERY</div><h1>Set a new password<span>.</span></h1><p className="subtitle reset-subtitle">Choose a strong password for your ManageFlow account.</p>
    {notice && <div className={`notice ${notice.type}`} role={notice.type === 'error' ? 'alert' : 'status'}>{notice.text}</div>}
    <form onSubmit={submit}><FormField id="new-password" label="New password" icon={LockKeyhole} type="password" autoComplete="new-password" placeholder="At least 10 characters" value={password} onChange={e => setPassword(e.target.value)} minLength={10}/><FormField id="confirm-password" label="Confirm password" icon={LockKeyhole} type="password" autoComplete="new-password" placeholder="Enter your new password again" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)}/><button className="primary-button reset-submit" type="submit" disabled={busy}>{busy ? 'Updating password…' : 'Update password'}<ArrowRight size={18}/></button></form>
    <div className="recovery-hint"><ShieldCheck size={16}/> Reset links expire after 30 minutes.</div><div className="register-prompt"><Link to="/">Back to login</Link></div>
  </AuthFrame>;
}
