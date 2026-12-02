import { useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { api } from '../api.js';
import { useLoad } from '../useLoad.js';
import { formatDate } from '../format.js';
import { StatusBadge } from '../components/Badges.jsx';

// Overdue, unfinished tasks in your projects. You can dismiss the alert for a task you're
// assigned to; it comes back if the task's due date changes (the server clears dismissals).
export default function Alerts() {
  const { refreshAlertCount } = useOutletContext();
  const { data, error, reload } = useLoad(() => api('/alerts'), []);
  const [actionError, setActionError] = useState('');

  async function dismiss(taskId) {
    setActionError('');
    try {
      await api(`/alerts/${taskId}/dismiss`, { method: 'POST' });
      reload();
      refreshAlertCount();
    } catch (err) {
      setActionError(err.message);
    }
  }

  if (error) return <p className="error">{error}</p>;
  if (!data) return <p className="text-gray-500">Loading…</p>;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Alerts</h1>
        <p className="text-sm text-gray-500">
          {data.total} overdue {data.total === 1 ? 'task' : 'tasks'}. Dismissing hides an alert for you
          only; it comes back if the due date changes.
        </p>
      </div>
      {actionError && <p className="error">{actionError}</p>}

      {data.items.length === 0 ? (
        <p className="card text-gray-500">Nothing overdue.</p>
      ) : (
        <ul className="space-y-2">
          {data.items.map((t) => (
            <li key={t._id} className="card flex flex-wrap items-center gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs text-gray-500">{t.project?.key}</span>
                  <Link to={`/tasks/${t._id}`} className="font-medium text-blue-700 hover:underline">
                    {t.title}
                  </Link>
                  <StatusBadge status={t.status} />
                </div>
                <div className="mt-1 text-sm text-gray-600">
                  Due {formatDate(t.dueDate)} ·{' '}
                  <span className="font-medium text-red-700">
                    {t.daysOverdue} {t.daysOverdue === 1 ? 'day' : 'days'} overdue
                  </span>{' '}
                  · {t.assignees.map((a) => a.name).join(', ') || 'Unassigned'}
                </div>
              </div>
              {t.canDismiss ? (
                <button className="btn" onClick={() => dismiss(t._id)}>
                  Dismiss
                </button>
              ) : (
                <span className="text-xs text-gray-400">Only assignees can dismiss</span>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
