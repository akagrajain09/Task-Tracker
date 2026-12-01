import { useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import { useLoad } from '../useLoad.js';



export default function MembersPanel({ project, onChange }) {
  const { isManager } = useAuth();
  const [adding, setAdding] = useState('');
  const [confirmRemove, setConfirmRemove] = useState(null);
  const [error, setError] = useState('');
  const { data: users } = useLoad(() => (isManager ? api('/users') : Promise.resolve([])), [isManager]);

  const memberIds = project.members.map((m) => m._id);
  const others = (users || []).filter((u) => !memberIds.includes(u._id));

  async function run(request) {
    setError('');
    try {
      await request();
      onChange();
    } catch (err) {
      setError(err.message);
    }
  }

  const add = () =>
    run(async () => {
      await api(`/projects/${project._id}/members`, { method: 'POST', body: { userId: adding } });
      setAdding('');
    });

  const remove = (userId) =>
    run(async () => {
      await api(`/projects/${project._id}/members/${userId}`, { method: 'DELETE' });
      setConfirmRemove(null);
    });

  return (
    <div className="card space-y-3">
      <h2 className="font-semibold">Members ({project.members.length})</h2>
      {error && <p className="error">{error}</p>}
      <ul className="space-y-1 text-sm">
        {project.members.map((m) => (
          <li key={m._id} className="flex items-center justify-between gap-2">
            <span>
              {m.name} <span className="text-xs text-gray-400">{m.role}</span>
              {m._id === project.owner._id && <span className="ml-1 text-xs text-blue-700">owner</span>}
            </span>
            {isManager && m._id !== project.owner._id && (
              confirmRemove === m._id ? (
                <span className="flex gap-1">
                  <button className="btn btn-danger px-2! py-0.5! text-xs" onClick={() => remove(m._id)}>
                    Remove and unassign
                  </button>
                  <button className="btn px-2! py-0.5! text-xs" onClick={() => setConfirmRemove(null)}>
                    Cancel
                  </button>
                </span>
              ) : (
                <button className="text-xs text-red-700 hover:underline" onClick={() => setConfirmRemove(m._id)}>
                  Remove
                </button>
              )
            )}
          </li>
        ))}
      </ul>
      {isManager && others.length > 0 && (
        <div className="flex gap-2">
          <select className="input" value={adding} onChange={(e) => setAdding(e.target.value)}>
            <option value="">Add a person…</option>
            {others.map((u) => (
              <option key={u._id} value={u._id}>
                {u.name}
              </option>
            ))}
          </select>
          <button className="btn" disabled={!adding} onClick={add}>
            Add
          </button>
        </div>
      )}
    </div>
  );
}
