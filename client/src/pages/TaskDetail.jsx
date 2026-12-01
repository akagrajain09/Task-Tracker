import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import { useLoad } from '../useLoad.js';
import { formatDate, isOverdue, STATUS_LABELS } from '../format.js';
import { StatusBadge, PriorityLabel } from '../components/Badges.jsx';
import TaskForm from '../components/TaskForm.jsx';
import Timeline from '../components/Timeline.jsx';



function moveLabel(task, to) {
  if (task.status === 'blocked') return `Unblock (back to ${STATUS_LABELS[to]})`;
  if (task.status === 'done') return 'Reopen';
  if (to === 'blocked') return 'Mark Blocked';
  if (to === 'in_progress') return 'Start work';
  return `Move to ${STATUS_LABELS[to]}`;
}

export default function TaskDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isManager } = useAuth();
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const task = useLoad(() => api(`/tasks/${id}`), [id]);
  const timeline = useLoad(() => api(`/tasks/${id}/timeline`), [id]);
  const projectId = task.data?.project._id;
  
  const project = useLoad(() => (projectId ? api(`/projects/${projectId}`) : Promise.resolve(null)), [projectId]);
  const projectTasks = useLoad(
    () => (projectId ? api(`/projects/${projectId}/tasks`) : Promise.resolve([])),
    [projectId]
  );

  if (task.error) return <p className="error">{task.error}</p>;
  if (!task.data) return <p className="text-gray-500">Loading…</p>;
  const t = task.data;

  const refresh = () => {
    task.reload();
    timeline.reload();
  };

  async function run(request) {
    setError('');
    setBusy(true);
    try {
      await request();
      refresh();
    } catch (err) {
      setError(err.message); 
    } finally {
      setBusy(false);
    }
  }

  const move = (to) => run(() => api(`/tasks/${id}/status`, { method: 'POST', body: { status: to } }));

  const assigneeIds = t.assignees.map((a) => a._id);
  const toggleAssignee = (userId) => {
    const next = assigneeIds.includes(userId) ? assigneeIds.filter((a) => a !== userId) : [...assigneeIds, userId];
    run(() => api(`/tasks/${id}/assignees`, { method: 'PUT', body: { assignees: next } }));
  };

  async function save(values) {
    await api(`/tasks/${id}`, { method: 'PATCH', body: values });
    setEditing(false);
    refresh();
  }

  
  async function remove() {
    setError('');
    try {
      await api(`/tasks/${id}`, { method: 'DELETE' });
      navigate(`/projects/${projectId}`);
    } catch (err) {
      setError(err.message);
    }
  }

  const unfinished = t.blockedBy.filter((b) => b.status !== 'done');
  const doneHidden = ['in_review'].includes(t.status) && unfinished.length > 0;

  return (
    <div className="space-y-4">
      <div>
        <Link to={`/projects/${projectId}`} className="text-sm text-blue-700 hover:underline">
          ← {t.project.key} · {t.project.name}
        </Link>
        <div className="mt-1 flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold">{t.title}</h1>
          <StatusBadge status={t.status} />
        </div>
      </div>

      {error && <p className="error">{error}</p>}

      <div className="grid gap-4 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-4">
          {editing ? (
            <TaskForm
              initial={t}
              projectTasks={projectTasks.data || []}
              onSubmit={save}
              onCancel={() => setEditing(false)}
            />
          ) : (
            <div className="card space-y-3">
              <p className="whitespace-pre-wrap text-gray-700">
                {t.description || <span className="text-gray-400">No description.</span>}
              </p>
              <dl className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
                <div>
                  <dt className="text-gray-500">Priority</dt>
                  <dd>
                    <PriorityLabel priority={t.priority} />
                  </dd>
                </div>
                <div>
                  <dt className="text-gray-500">Due</dt>
                  <dd className={isOverdue(t) ? 'font-medium text-red-700' : ''}>
                    {formatDate(t.dueDate)} {isOverdue(t) && '(overdue)'}
                  </dd>
                </div>
                <div>
                  <dt className="text-gray-500">Created by</dt>
                  <dd>{t.createdBy?.name || '—'}</dd>
                </div>
                <div>
                  <dt className="text-gray-500">Completed</dt>
                  <dd>{formatDate(t.completedAt)}</dd>
                </div>
              </dl>
              {t.blockedBy.length > 0 && (
                <div className="text-sm">
                  <span className="text-gray-500">Blocked by: </span>
                  {t.blockedBy.map((b, i) => (
                    <span key={b._id}>
                      {i > 0 && ', '}
                      <Link to={`/tasks/${b._id}`} className="text-blue-700 hover:underline">
                        {b.title}
                      </Link>{' '}
                      <span className="text-xs text-gray-500">({STATUS_LABELS[b.status]})</span>
                    </span>
                  ))}
                </div>
              )}
              <div className="flex gap-2">
                <button className="btn" onClick={() => setEditing(true)}>
                  Edit
                </button>
                {isManager &&
                  (confirmDelete ? (
                    <>
                      <button className="btn btn-danger" onClick={remove}>
                        Yes, delete task
                      </button>
                      <button className="btn" onClick={() => setConfirmDelete(false)}>
                        Cancel
                      </button>
                    </>
                  ) : (
                    <button className="btn btn-danger" onClick={() => setConfirmDelete(true)}>
                      Delete
                    </button>
                  ))}
              </div>
            </div>
          )}

          {timeline.data && <Timeline taskId={id} entries={timeline.data} onAdded={timeline.reload} />}
        </div>

        <aside className="space-y-4">
          <div className="card space-y-2">
            <h2 className="font-semibold">Status</h2>
            <div className="flex flex-wrap gap-2">
              {t.allowedMoves.map((to) => (
                <button key={to} className="btn" disabled={busy} onClick={() => move(to)}>
                  {moveLabel(t, to)}
                </button>
              ))}
            </div>
            {doneHidden && (
              <p className="text-xs text-gray-500">
                Can't be marked Done until {unfinished.map((b) => `"${b.title}"`).join(', ')}{' '}
                {unfinished.length > 1 ? 'are' : 'is'} finished.
              </p>
            )}
          </div>

          <div className="card space-y-2">
            <h2 className="font-semibold">Assignees</h2>
            <p className="text-xs text-gray-500">Only members of {t.project.key} can be assigned.</p>
            {(project.data?.members || []).map((m) => (
              <label key={m._id} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  disabled={busy}
                  checked={assigneeIds.includes(m._id)}
                  onChange={() => toggleAssignee(m._id)}
                />
                {m.name}
              </label>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
