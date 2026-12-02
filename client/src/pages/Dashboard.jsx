import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import { useLoad } from '../useLoad.js';
import { STATUS_LABELS } from '../format.js';




function Tile({ label, value, to, tone = '' }) {
  return (
    <Link to={to} className="card block hover:border-gray-400">
      <div className="text-sm text-gray-500">{label}</div>
      <div className={`mt-1 text-3xl font-semibold ${tone}`}>{value}</div>
    </Link>
  );
}


function BarList({ rows }) {
  const max = Math.max(1, ...rows.map((r) => r.count));
  return (
    <ul className="space-y-0.5">
      {rows.map((r) => (
        <li key={r.key}>
          <Link to={r.to} className="grid grid-cols-[8rem_1fr_2rem] items-center gap-2 rounded px-1 py-1 text-sm hover:bg-gray-50">
            <span className="truncate text-gray-700">{r.label}</span>
            <span className="h-3 rounded-r bg-gray-100">
              <span
                className="block h-3 rounded-r bg-blue-600"
                style={{ width: `${(r.count / max) * 100}%` }}
                title={`${r.label}: ${r.count}`}
              />
            </span>
            <span className="text-right tabular-nums text-gray-900">{r.count}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}


function WeekChart({ weeks }) {
  const max = Math.max(1, ...weeks.map((w) => w.count));
  const label = (iso) =>
    new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
  return (
    <div>
      <div className="flex h-40 items-end gap-0.5 border-b border-gray-300">
        {weeks.map((w, i) => (
          <div key={w.weekStart} className="flex h-full flex-1 flex-col items-center justify-end">
            <span className="mb-1 text-xs tabular-nums text-gray-700">{w.count || ''}</span>
            <div
              className={`w-full max-w-12 rounded-t ${i === weeks.length - 1 ? 'bg-blue-400' : 'bg-blue-600'}`}
              style={{ height: `${(w.count / max) * 100}%` }}
              title={`Week of ${label(w.weekStart)}: ${w.count} completed`}
            />
          </div>
        ))}
      </div>
      <div className="mt-1 flex gap-0.5">
        {weeks.map((w) => (
          <span key={w.weekStart} className="flex-1 text-center text-xs text-gray-500">
            {label(w.weekStart)}
          </span>
        ))}
      </div>
      <p className="mt-2 text-xs text-gray-500">
        Tasks moved to Done per week (weeks start Monday, UTC). The lighter bar is the current, unfinished week.
      </p>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const { data, error } = useLoad(() => api('/dashboard'), []);

  if (error) return <p className="error">{error}</p>;
  if (!data) return <p className="text-gray-500">Loading…</p>;

  const statusRows = data.byStatus.map((s) => ({
    key: s.status,
    label: STATUS_LABELS[s.status],
    count: s.count,
    to: `/tasks?status=${s.status}`,
  }));
  const assigneeRows = data.byAssignee.map((a) => ({
    key: a.userId || 'none',
    label: a.name,
    count: a.count,
    
    to: a.userId ? `/tasks?assignee=${a.userId}` : '/tasks',
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="text-sm text-gray-500">
          {user.role === 'manager' ? 'All active projects.' : 'Active projects you are a member of.'}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Tile label="Open tasks" value={data.openTasks} to="/tasks" />
        <Tile label="Overdue" value={data.overdue} to="/tasks?overdue=true&sort=dueDate&order=asc" tone={data.overdue ? 'text-red-700' : ''} />
        <Tile label="Due this week" value={data.dueThisWeek} to="/tasks?sort=dueDate&order=asc" />
        <Tile label="Completed this week" value={data.completedThisWeek} to="/tasks?status=done" />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <section className="card">
          <h2 className="mb-3 font-semibold">Tasks by status</h2>
          <BarList rows={statusRows} />
        </section>
        <section className="card">
          <h2 className="mb-1 font-semibold">Open tasks by assignee</h2>
          <p className="mb-3 text-xs text-gray-500">A task with two people counts for each of them.</p>
          {assigneeRows.length ? <BarList rows={assigneeRows} /> : <p className="text-sm text-gray-500">No open tasks.</p>}
        </section>
      </div>

      <section className="card">
        <h2 className="mb-3 font-semibold">Completions, last 8 weeks</h2>
        <WeekChart weeks={data.completionsByWeek} />
      </section>
    </div>
  );
}
