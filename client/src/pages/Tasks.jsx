import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api, toQuery } from '../api.js';
import { useLoad } from '../useLoad.js';
import { formatDate, isOverdue, PRIORITIES, STATUS_LABELS, STATUSES } from '../format.js';
import { StatusBadge, PriorityLabel } from '../components/Badges.jsx';
import BulkBar from '../components/BulkBar.jsx';

const FILTER_KEYS = ['q', 'project', 'status', 'assignee', 'priority', 'overdue', 'sort', 'order', 'page'];

// Tasks across every project the user can see. All filtering, sorting and paging is done by
// the server; the browser only ever holds one page. Filters live in the URL, so the back
// button and shared links keep them. `fixed` pins filters for other pages (My Tasks).
export default function Tasks({ title = 'All tasks', fixed = {} }) {
  const [params, setParams] = useSearchParams();
  const filters = { ...Object.fromEntries(FILTER_KEYS.map((k) => [k, params.get(k) || ''])), ...fixed };
  const query = toQuery(filters);

  const [search, setSearch] = useState(filters.q);
  const [selected, setSelected] = useState([]);

  const list = useLoad(() => api(`/tasks${query}`), [query]);
  const { data: projects } = useLoad(() => api('/projects'), []);
  const { data: users } = useLoad(() => api('/users'), []);

  // Changing any filter goes back to page 1 and clears the selection.
  const setFilter = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.delete('page');
    setParams(next);
    setSelected([]);
  };

  // Search as you type, but only after a short pause, not on every keystroke.
  useEffect(() => {
    if (search === filters.q) return;
    const timer = setTimeout(() => setFilter('q', search.trim()), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const items = list.data?.items || [];
  const allOnPage = items.length > 0 && items.every((t) => selected.includes(t._id));
  const toggle = (id) => setSelected(selected.includes(id) ? selected.filter((s) => s !== id) : [...selected, id]);
  const toggleAll = () => setSelected(allOnPage ? [] : items.map((t) => t._id));

  const { page = 1, pages = 0, total = 0, limit = 20 } = list.data || {};
  const exportQuery = toQuery({ ...filters, page: '' });

  const select = (key, options, placeholder) =>
    !(key in fixed) && (
      <select className="input w-auto" value={filters[key]} onChange={(e) => setFilter(key, e.target.value)}>
        <option value="">{placeholder}</option>
        {options.map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
    );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold">{title}</h1>
        {/* A plain link: same origin, so the auth cookie goes with it and the browser downloads the file. */}
        <a className="btn" href={`/api/tasks/export${exportQuery}`}>
          Export CSV
        </a>
      </div>

      <div className="card flex flex-wrap items-center gap-2">
        <input
          className="input w-56"
          placeholder="Search title or description…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {select('project', (projects || []).map((p) => [p._id, `${p.key} · ${p.name}`]), 'All projects')}
        {select('status', STATUSES.map((s) => [s, STATUS_LABELS[s]]), 'Any status')}
        {select('assignee', [['me', 'Me'], ...(users || []).map((u) => [u._id, u.name])], 'Anyone')}
        {select('priority', PRIORITIES.map((p) => [p, p[0].toUpperCase() + p.slice(1)]), 'Any priority')}
        <label className="flex items-center gap-1 text-sm">
          <input
            type="checkbox"
            checked={filters.overdue === 'true'}
            onChange={(e) => setFilter('overdue', e.target.checked ? 'true' : '')}
          />
          Overdue only
        </label>
        <span className="ml-auto flex items-center gap-1 text-sm">
          Sort
          <select className="input w-auto" value={filters.sort} onChange={(e) => setFilter('sort', e.target.value)}>
            <option value="">Last updated</option>
            <option value="dueDate">Due date</option>
            <option value="priority">Priority</option>
          </select>
          <select className="input w-auto" value={filters.order} onChange={(e) => setFilter('order', e.target.value)}>
            <option value="">Descending</option>
            <option value="asc">Ascending</option>
          </select>
        </span>
      </div>

      <BulkBar
        selectedIds={selected}
        users={users || []}
        onDone={() => {
          setSelected([]);
          list.reload();
        }}
      />

      {list.error && <p className="error">{list.error}</p>}
      <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left text-gray-600">
            <tr>
              <th className="w-8 px-3 py-2">
                <input type="checkbox" checked={allOnPage} onChange={toggleAll} aria-label="Select page" />
              </th>
              <th className="px-3 py-2">Task</th>
              <th className="px-3 py-2">Project</th>
              <th className="px-3 py-2">Status</th>
              <th className="px-3 py-2">Priority</th>
              <th className="px-3 py-2">Due</th>
              <th className="px-3 py-2">Assignees</th>
            </tr>
          </thead>
          <tbody>
            {items.map((t) => (
              <tr key={t._id} className={`border-t border-gray-100 ${selected.includes(t._id) ? 'bg-blue-50' : ''}`}>
                <td className="px-3 py-2">
                  <input type="checkbox" checked={selected.includes(t._id)} onChange={() => toggle(t._id)} />
                </td>
                <td className="px-3 py-2">
                  <Link to={`/tasks/${t._id}`} className="font-medium text-blue-700 hover:underline">
                    {t.title}
                  </Link>
                </td>
                <td className="px-3 py-2 font-mono text-xs">{t.project?.key}</td>
                <td className="px-3 py-2">
                  <StatusBadge status={t.status} />
                </td>
                <td className="px-3 py-2">
                  <PriorityLabel priority={t.priority} />
                </td>
                <td className={`whitespace-nowrap px-3 py-2 ${isOverdue(t) ? 'font-medium text-red-700' : ''}`}>
                  {formatDate(t.dueDate)}
                </td>
                <td className="px-3 py-2 text-gray-700">{t.assignees.map((a) => a.name).join(', ') || '—'}</td>
              </tr>
            ))}
            {list.data && items.length === 0 && (
              <tr>
                <td colSpan={7} className="px-3 py-6 text-center text-gray-500">
                  No tasks match these filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between text-sm text-gray-600">
        <span>
          {total === 0 ? 'No matches' : `Showing ${(page - 1) * limit + 1}–${Math.min(page * limit, total)} of ${total}`}
        </span>
        <span className="flex items-center gap-2">
          <button className="btn" disabled={page <= 1} onClick={() => setFilter('page', String(page - 1))}>
            Previous
          </button>
          Page {pages ? page : 0} of {pages}
          <button className="btn" disabled={page >= pages} onClick={() => setFilter('page', String(page + 1))}>
            Next
          </button>
        </span>
      </div>
    </div>
  );
}
