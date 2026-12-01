import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import { useLoad } from '../useLoad.js';
import ProjectForm from '../components/ProjectForm.jsx';



export default function Projects() {
  const { isManager } = useAuth();
  const [archived, setArchived] = useState(false);
  const [editing, setEditing] = useState(null); 
  const [actionError, setActionError] = useState('');

  const { data: projects, error, reload } = useLoad(
    () => api(`/projects?archived=${archived}`),
    [archived]
  );
  const { data: users } = useLoad(() => (isManager ? api('/users') : Promise.resolve([])), [isManager]);

  async function save(values) {
    if (editing === 'new') await api('/projects', { method: 'POST', body: values });
    else await api(`/projects/${editing._id}`, { method: 'PATCH', body: values });
    setEditing(null);
    reload();
  }

  async function toggleArchive(project) {
    setActionError('');
    try {
      await api(`/projects/${project._id}/${project.archived ? 'restore' : 'archive'}`, { method: 'POST' });
      reload();
    } catch (err) {
      setActionError(err.message);
    }
  }

  const tabClass = (active) =>
    `px-3 py-1.5 text-sm font-medium border-b-2 ${
      active ? 'border-blue-600 text-blue-700' : 'border-transparent text-gray-600 hover:text-gray-900'
    }`;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Projects</h1>
        {isManager && !editing && (
          <button className="btn btn-primary" onClick={() => setEditing('new')}>
            New project
          </button>
        )}
      </div>

      {editing && (
        <ProjectForm
          key={editing._id || 'new'}
          initial={editing === 'new' ? null : editing}
          users={users || []}
          onSubmit={save}
          onCancel={() => setEditing(null)}
        />
      )}

      <div className="flex gap-2 border-b border-gray-200">
        <button className={tabClass(!archived)} onClick={() => setArchived(false)}>
          Active
        </button>
        <button className={tabClass(archived)} onClick={() => setArchived(true)}>
          Archived
        </button>
      </div>

      {(error || actionError) && <p className="error">{error || actionError}</p>}
      {!projects ? (
        <p className="text-gray-500">Loading…</p>
      ) : projects.length === 0 ? (
        <p className="text-gray-500">{archived ? 'No archived projects.' : 'No projects yet.'}</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left text-gray-600">
              <tr>
                <th className="px-3 py-2">Key</th>
                <th className="px-3 py-2">Name</th>
                <th className="px-3 py-2">Owner</th>
                <th className="px-3 py-2">Members</th>
                {isManager && <th className="px-3 py-2" />}
              </tr>
            </thead>
            <tbody>
              {projects.map((p) => (
                <tr key={p._id} className="border-t border-gray-100">
                  <td className="px-3 py-2 font-mono">{p.key}</td>
                  <td className="px-3 py-2">
                    <Link to={`/projects/${p._id}`} className="font-medium text-blue-700 hover:underline">
                      {p.name}
                    </Link>
                    {p.description && <p className="text-xs text-gray-500">{p.description}</p>}
                  </td>
                  <td className="px-3 py-2">{p.owner?.name}</td>
                  <td className="px-3 py-2">{p.members.length}</td>
                  {isManager && (
                    <td className="space-x-2 whitespace-nowrap px-3 py-2 text-right">
                      {!p.archived && (
                        <button className="btn" onClick={() => setEditing(p)}>
                          Edit
                        </button>
                      )}
                      <button className="btn" onClick={() => toggleArchive(p)}>
                        {p.archived ? 'Restore' : 'Archive'}
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
