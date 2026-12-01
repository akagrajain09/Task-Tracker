import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useLoad } from '../useLoad.js';
import { formatDate, isOverdue, STATUSES } from '../format.js';
import { StatusBadge, PriorityLabel } from '../components/Badges.jsx';
import TaskForm from '../components/TaskForm.jsx';
import MembersPanel from '../components/MembersPanel.jsx';


export default function ProjectDetail() {
  const { id } = useParams();
  const [creating, setCreating] = useState(false);
  const project = useLoad(() => api(`/projects/${id}`), [id]);
  const tasks = useLoad(() => api(`/projects/${id}/tasks`), [id]);

  if (project.error) return <p className="error">{project.error}</p>;
  if (!project.data || !tasks.data) return <p className="text-gray-500">Loading…</p>;

  const p = project.data;
  const memberName = (userId) => p.members.find((m) => m._id === userId)?.name || 'former member';

  async function createTask(values) {
    await api(`/projects/${id}/tasks`, { method: 'POST', body: values });
    setCreating(false);
    tasks.reload();
  }

  
  const refreshAll = () => {
    project.reload();
    tasks.reload();
  };

  const sorted = [...tasks.data].sort((a, b) => STATUSES.indexOf(a.status) - STATUSES.indexOf(b.status));

  return (
    <div className="space-y-4">
      <div>
        <Link to="/projects" className="text-sm text-blue-700 hover:underline">
          ← Projects
        </Link>
        <h1 className="mt-1 text-2xl font-semibold">
          <span className="mr-2 font-mono text-gray-500">{p.key}</span>
          {p.name}
        </h1>
        {p.description && <p className="text-gray-600">{p.description}</p>}
        <p className="text-sm text-gray-500">Owner: {p.owner.name}</p>
      </div>

      {p.archived && (
        <p className="rounded-md bg-yellow-50 px-3 py-2 text-sm text-yellow-800">
          This project is archived. Its tasks are kept, but it is hidden from the default views and
          new tasks can't be added until a manager restores it.
        </p>
      )}

      <div className="grid gap-4 lg:grid-cols-[1fr_18rem]">
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Tasks ({tasks.data.length})</h2>
            {!p.archived && !creating && (
              <button className="btn btn-primary" onClick={() => setCreating(true)}>
                New task
              </button>
            )}
          </div>

          {creating && <TaskForm projectTasks={tasks.data} onSubmit={createTask} onCancel={() => setCreating(false)} />}
          {tasks.error && <p className="error">{tasks.error}</p>}

          {sorted.length === 0 ? (
            <p className="text-gray-500">No tasks yet.</p>
          ) : (
            <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-left text-gray-600">
                  <tr>
                    <th className="px-3 py-2">Title</th>
                    <th className="px-3 py-2">Status</th>
                    <th className="px-3 py-2">Priority</th>
                    <th className="px-3 py-2">Due</th>
                    <th className="px-3 py-2">Assignees</th>
                  </tr>
                </thead>
                <tbody>
                  {sorted.map((t) => (
                    <tr key={t._id} className="border-t border-gray-100">
                      <td className="px-3 py-2">
                        <Link to={`/tasks/${t._id}`} className="font-medium text-blue-700 hover:underline">
                          {t.title}
                        </Link>
                        {t.blockedBy.length > 0 && (
                          <span className="ml-2 text-xs text-gray-400">blocked by {t.blockedBy.length}</span>
                        )}
                      </td>
                      <td className="px-3 py-2">
                        <StatusBadge status={t.status} />
                      </td>
                      <td className="px-3 py-2">
                        <PriorityLabel priority={t.priority} />
                      </td>
                      <td className={`whitespace-nowrap px-3 py-2 ${isOverdue(t) ? 'font-medium text-red-700' : ''}`}>
                        {formatDate(t.dueDate)}
                      </td>
                      <td className="px-3 py-2 text-gray-700">
                        {t.assignees.map(memberName).join(', ') || <span className="text-gray-400">—</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <aside>
          <MembersPanel project={p} onChange={refreshAll} />
        </aside>
      </div>
    </div>
  );
}
