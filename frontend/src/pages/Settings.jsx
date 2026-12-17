import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { authApi, errorMessage } from '../services/api.js';
import { useToast } from '../context/ToastContext.jsx';

export default function Settings() {
  const { admin, setAdmin } = useAuth();
  const toast = useToast();
  const [name, setName] = useState(admin.name);
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const save = async (e) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) return setError('Name is required');
    if (pw.newPassword) {
      if (pw.newPassword.length < 8) return setError('New password must be at least 8 characters');
      if (pw.newPassword !== pw.confirm) return setError('New password and confirmation do not match');
    }
    setBusy(true);
    try {
      const payload = { name };
      if (pw.newPassword) { payload.currentPassword = pw.currentPassword; payload.newPassword = pw.newPassword; }
      const { data } = await authApi.updateProfile(payload);
      setAdmin(data.admin);
      setPw({ currentPassword: '', newPassword: '', confirm: '' });
      toast.success('Profile updated');
    } catch (err) { setError(errorMessage(err)); }
    finally { setBusy(false); }
  };

  const setP = (k) => (e) => setPw({ ...pw, [k]: e.target.value });

  return (
    <>
      <div className="page-head"><h1>Profile & settings</h1></div>
      <form className="card form-narrow" onSubmit={save} noValidate>
        {error && <div className="alert alert-error">{error}</div>}
        <div className="field"><label htmlFor="email">Email address</label>
          <input id="email" value={admin.email} disabled /></div>
        <div className="field"><label htmlFor="name">Full name</label>
          <input id="name" value={name} onChange={(e) => setName(e.target.value)} /></div>
        <h3>Change password</h3>
        <div className="field"><label htmlFor="cur">Current password</label>
          <input id="cur" type="password" autoComplete="current-password" value={pw.currentPassword} onChange={setP('currentPassword')} /></div>
        <div className="field"><label htmlFor="new">New password</label>
          <input id="new" type="password" autoComplete="new-password" value={pw.newPassword} onChange={setP('newPassword')} />
          <span className="hint">Leave blank to keep your current password.</span></div>
        <div className="field"><label htmlFor="conf">Confirm new password</label>
          <input id="conf" type="password" autoComplete="new-password" value={pw.confirm} onChange={setP('confirm')} /></div>
        <div className="form-actions"><button className="btn btn-primary" disabled={busy}>{busy ? 'Saving...' : 'Save changes'}</button></div>
      </form>
    </>
  );
}
