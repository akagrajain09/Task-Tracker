import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';



export default function Login() {
  const { user, login, register } = useAuth();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const isLogin = mode === 'login';
  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (isLogin) await login(form.email, form.password);
      else await register(form.name, form.email, form.password);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <form onSubmit={submit} className="card w-full max-w-sm space-y-4">
        <h1 className="text-xl font-semibold">{isLogin ? 'Sign in' : 'Create an account'}</h1>
        {error && <p className="error">{error}</p>}

        {!isLogin && (
          <div>
            <label className="label">Name</label>
            <input className="input" value={form.name} onChange={set('name')} required />
          </div>
        )}
        <div>
          <label className="label">Email</label>
          <input className="input" type="email" value={form.email} onChange={set('email')} required />
        </div>
        <div>
          <label className="label">Password</label>
          <input className="input" type="password" value={form.password} onChange={set('password')} required />
        </div>

        <button className="btn btn-primary w-full justify-center" disabled={busy}>
          {busy ? 'Please wait…' : isLogin ? 'Sign in' : 'Sign up'}
        </button>

        <p className="text-center text-sm text-gray-600">
          {isLogin ? 'No account yet? ' : 'Already have an account? '}
          <button
            type="button"
            className="text-blue-600 hover:underline"
            onClick={() => setMode(isLogin ? 'register' : 'login')}
          >
            {isLogin ? 'Sign up' : 'Sign in'}
          </button>
        </p>
        {isLogin && (
          <p className="text-center text-xs text-gray-500">
            Demo: manager@demo.com or member@demo.com, password demo1234
          </p>
        )}
      </form>
    </div>
  );
}
