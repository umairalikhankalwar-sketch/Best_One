import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { errorMessage } from '../services/api.js';

export default function Login() {
  const { admin, login, registerFirst } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [setup, setSetup] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (admin) return <Navigate to={location.state?.from?.pathname || '/'} replace />;

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.email || !form.password || (setup && !form.name)) return setError('Fill in all fields to continue');
    setBusy(true);
    try {
      if (setup) await registerFirst(form.name, form.email, form.password);
      else await login(form.email, form.password);
      navigate('/', { replace: true });
    } catch (err) {
      setError(setup && err.response?.status === 401
        ? 'An administrator already exists. Log in instead.'
        : errorMessage(err));
    } finally { setBusy(false); }
  };

  return (
    <div className="login-page">
      <div className="login-board">
        <h1>Student<br />Records</h1>
        <p>Admissions, rolls and contact details for every student, in one place.</p>
      </div>
      <form className="login-card" onSubmit={submit} noValidate>
        <h2>{setup ? 'Create the first administrator' : 'Admin login'}</h2>
        {error && <div className="alert alert-error">{error}</div>}
        {setup && (
          <div className="field">
            <label htmlFor="name">Full name</label>
            <input id="name" value={form.name} onChange={set('name')} autoComplete="name" />
          </div>
        )}
        <div className="field">
          <label htmlFor="email">Email address</label>
          <input id="email" type="email" value={form.email} onChange={set('email')} autoComplete="username" />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input id="password" type="password" value={form.password} onChange={set('password')}
            autoComplete={setup ? 'new-password' : 'current-password'} />
          {setup && <span className="hint">At least 8 characters.</span>}
        </div>
        <button className="btn btn-primary btn-block" disabled={busy}>
          {busy ? 'Please wait...' : setup ? 'Create account' : 'Log in'}
        </button>
        <button type="button" className="link-btn center" onClick={() => { setSetup(!setup); setError(''); }}>
          {setup ? 'Back to login' : 'First time here? Set up the administrator'}
        </button>
      </form>
    </div>
  );
}
