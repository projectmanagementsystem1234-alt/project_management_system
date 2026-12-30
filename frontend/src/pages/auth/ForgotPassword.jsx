import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, KeyRound, Mail } from 'lucide-react';
import BrandLogo from '../../components/auth/BrandLogo.jsx';
import FormField from '../../components/auth/FormField.jsx';

export default function ForgotPassword() {
  const [email, setEmail] = useState(''); const [busy, setBusy] = useState(false); const [notice, setNotice] = useState(null);
  async function submit(event) {
    event.preventDefault(); setBusy(true); setNotice(null);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || ''}/api/auth/forgot-password`, { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: email.trim() }) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || 'Could not send the reset link. Please try again.');
      setNotice({ type: 'success', text: data.message || 'If an account exists for this email, a reset link is on its way.' });
    } catch (error) { setNotice({ type: 'error', text: error.message || 'Unable to connect. Please try again.' }); }
    finally { setBusy(false); }
  }

  return <main className="recovery-shell"><section className="recovery-card" aria-labelledby="forgot-heading">
    <div className="recovery-brand"><BrandLogo/></div>
    <div className="recovery-title-row"><span className="recovery-key-icon"><KeyRound size={25}/></span><h1 id="forgot-heading">Forgot Password?</h1></div>
    <p className="recovery-description">Enter your registered email address to reset your password.</p>
    {notice && <div className={`recovery-notice ${notice.type}`} role={notice.type === 'error' ? 'alert' : 'status'}>{notice.text}</div>}
    <form className="recovery-form" onSubmit={submit}><FormField id="reset-email" label="Email Address" icon={Mail} type="email" autoComplete="email" placeholder="Enter your email" value={email} onChange={event => setEmail(event.target.value)}/><button className="recovery-submit" type="submit" disabled={busy}>{busy ? 'Sending Reset Link…' : 'Send Reset Link'}{!busy && <ArrowRight size={17}/>}</button></form>
    <div className="recovery-bottom">A secure, time-limited reset link will be sent if the account exists.</div>
    <Link className="recovery-back" to="/"><ArrowLeft size={17}/> Back to Login</Link>
  </section></main>;
}
