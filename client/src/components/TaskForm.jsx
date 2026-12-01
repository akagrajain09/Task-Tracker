import { useState } from 'react';
import { PRIORITIES, STATUS_LABELS, toDateInput } from '../format.js';



export default function TaskForm({ initial, projectTasks, onSubmit, onCancel }) {
  const [form, setForm] = useState({
    title: initial?.title || '',
    description: initial?.description || '',
    priority: initial?.priority || 'medium',
    dueDate: toDateInput(initial?.dueDate),
    blockedBy: (initial?.blockedBy || []).map((b) => b._id || b),
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });
  const toggleBlocker = (id) =>
    setForm({
      ...form,
      blockedBy: form.blockedBy.includes(id) ? form.blockedBy.filter((b) => b !== id) : [...form.blockedBy, id],
    });

  const candidates = projectTasks.filter((t) => t._id !== initial?._id);

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await onSubmit(form);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="card space-y-3">
      {error && <p className="error">{error}</p>}
      <div>
        <label className="label">Title</label>
        <input className="input" value={form.title} onChange={set('title')} required />
      </div>
      <div>
        <label className="label">Description</label>
        <textarea className="input" rows={3} value={form.description} onChange={set('description')} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="label">Priority</label>
          <select className="input capitalize" value={form.priority} onChange={set('priority')}>
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Due date (optional)</label>
          <input className="input" type="date" value={form.dueDate} onChange={set('dueDate')} />
        </div>
      </div>

      {candidates.length > 0 && (
        <div>
          <label className="label">Blocked by</label>
          <div className="max-h-40 space-y-1 overflow-y-auto rounded-md border border-gray-200 p-2">
            {candidates.map((t) => (
              <label key={t._id} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.blockedBy.includes(t._id)}
                  onChange={() => toggleBlocker(t._id)}
                />
                <span>{t.title}</span>
                <span className="text-xs text-gray-400">{STATUS_LABELS[t.status]}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      <div className="flex gap-2">
        <button className="btn btn-primary" disabled={busy}>
          {initial ? 'Save changes' : 'Create task'}
        </button>
        <button type="button" className="btn" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
