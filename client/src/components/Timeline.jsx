import { useState } from 'react';
import { api } from '../api.js';
import { formatDateTime } from '../format.js';

const FIELD_NAMES = { dueDate: 'due date', blockedBy: 'blocked by' };
const value = (v) => <span className="font-medium">{v ?? 'none'}</span>;

function describe(entry) {
  const who = <span className="font-medium">{entry.actor?.name || 'Someone'}</span>;
  switch (entry.type) {
    case 'created':
      return <>{who} created the task</>;
    case 'assigned':
      return <>{who} assigned {value(entry.user?.name)}</>;
    case 'unassigned':
      return <>{who} unassigned {value(entry.user?.name)}</>;
    case 'field_change':
      return (
        <>
          {who} changed {FIELD_NAMES[entry.field] || entry.field} from {value(entry.from)} to {value(entry.to)}
        </>
      );
    default:
      return <>{who} commented</>;
  }
}



export default function Timeline({ taskId, entries, onAdded }) {
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function addComment(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api(`/tasks/${taskId}/comments`, { method: 'POST', body: { text } });
      setText('');
      onAdded();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card space-y-4">
      <h2 className="font-semibold">Timeline</h2>
      <ol className="space-y-3 border-l border-gray-200 pl-4">
        {entries.map((entry) => (
          <li key={entry._id} className="text-sm">
            <div className="text-xs text-gray-400">{formatDateTime(entry.createdAt)}</div>
            <div>{describe(entry)}</div>
            {entry.type === 'comment' && (
              <p className="mt-1 whitespace-pre-wrap rounded-md bg-gray-50 px-3 py-2">{entry.text}</p>
            )}
          </li>
        ))}
      </ol>
      <form onSubmit={addComment} className="space-y-2">
        {error && <p className="error">{error}</p>}
        <textarea
          className="input"
          rows={2}
          placeholder="Add a comment…"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button className="btn" disabled={busy || !text.trim()}>
          Comment
        </button>
      </form>
    </div>
  );
}
