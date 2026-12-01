import { useState } from 'react';
import { api } from '../api.js';
import { STATUS_LABELS, STATUSES } from '../format.js';

// Applies one change to every selected task. The server tries each task separately and
// reports back per task, so the result panel lists what worked and what was refused and why.
export default function BulkBar({ selectedIds, users, onDone }) {
  const [action, setAction] = useState('status');
  const [value, setValue] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const needsValue = action !== 'dueDate'; // an empty due date means "clear it"

  async function apply() {
    setBusy(true);
    setError('');
    setResult(null);
    try {
      const res = await api('/tasks/bulk', {
        method: 'POST',
        body: { taskIds: selectedIds, action, value: value || null },
      });
      setResult(res);
      onDone(res);
    } catch (err) {
      setError(err.message); // the whole request was invalid, e.g. no action chosen
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-2">
      {selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm">
          <span className="font-medium">{selectedIds.length} selected</span>
          <select
            className="input w-auto"
            value={action}
            onChange={(e) => {
              setAction(e.target.value);
              setValue('');
            }}
          >
            <option value="status">Move to status</option>
            <option value="assign">Assign person</option>
            <option value="unassign">Unassign person</option>
            <option value="dueDate">Set due date</option>
          </select>

          {action === 'status' && (
            <select className="input w-auto" value={value} onChange={(e) => setValue(e.target.value)}>
              <option value="">Choose status…</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABELS[s]}
                </option>
              ))}
            </select>
          )}
          {(action === 'assign' || action === 'unassign') && (
            <select className="input w-auto" value={value} onChange={(e) => setValue(e.target.value)}>
              <option value="">Choose person…</option>
              {users.map((u) => (
                <option key={u._id} value={u._id}>
                  {u.name}
                </option>
              ))}
            </select>
          )}
          {action === 'dueDate' && (
            <>
              <input className="input w-auto" type="date" value={value} onChange={(e) => setValue(e.target.value)} />
              {!value && <span className="text-xs text-gray-500">(empty clears the due date)</span>}
            </>
          )}

          <button className="btn btn-primary" disabled={busy || (needsValue && !value)} onClick={apply}>
            {busy ? 'Applying…' : 'Apply'}
          </button>
        </div>
      )}

      {error && <p className="error">{error}</p>}

      {result && (
        <div className="card space-y-2 text-sm">
          <div className="flex items-center justify-between">
            <p>
              <span className="font-medium text-green-700">{result.succeeded} updated</span>
              {result.failed > 0 && <span className="font-medium text-red-700">, {result.failed} rejected</span>}
            </p>
            <button className="text-xs text-gray-500 hover:underline" onClick={() => setResult(null)}>
              Close
            </button>
          </div>
          <ul className="space-y-1">
            {result.results.map((r) => (
              <li key={r.taskId} className={r.ok ? 'text-green-800' : 'text-red-800'}>
                {r.ok ? '✓' : '✗'} {r.title || r.taskId}
                {!r.ok && <span className="text-gray-700">: {r.error}</span>}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
