import { useState } from 'react';


export default function ProjectForm({ initial, users, onSubmit, onCancel }) {
  const [form, setForm] = useState({
    key: initial?.key || '',
    name: initial?.name || '',
    description: initial?.description || '',
    owner: initial?.owner?._id || initial?.owner || '',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await onSubmit({ ...form, owner: form.owner || undefined });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="card space-y-3">
      {error && <p className="error">{error}</p>}
      <div className="grid gap-3 sm:grid-cols-[8rem_1fr]">
        <div>
          <label className="label">Key</label>
          <input className="input uppercase" value={form.key} onChange={set('key')} placeholder="WEB" required />
        </div>
        <div>
          <label className="label">Name</label>
          <input className="input" value={form.name} onChange={set('name')} required />
        </div>
      </div>
      <div>
        <label className="label">Description</label>
        <textarea className="input" rows={2} value={form.description} onChange={set('description')} />
      </div>
      <div>
        <label className="label">Owner</label>
        <select className="input" value={form.owner} onChange={set('owner')}>
          <option value="">Me</option>
          {users.map((u) => (
            <option key={u._id} value={u._id}>
              {u.name} ({u.role})
            </option>
          ))}
        </select>
      </div>
      <div className="flex gap-2">
        <button className="btn btn-primary" disabled={busy}>
          {initial ? 'Save' : 'Create project'}
        </button>
        <button type="button" className="btn" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
