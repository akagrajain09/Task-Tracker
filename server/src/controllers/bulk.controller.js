import { badRequest } from '../utils/httpError.js';
import {
  getVisibleTask,
  changeStatus,
  setAssignees,
  updateTaskFields,
} from '../services/taskService.js';

const ACTIONS = ['status', 'assign', 'unassign', 'dueDate'];



async function applyAction(task, project, action, value, actor) {
  if (action === 'status') return changeStatus(task, value, actor);
  if (action === 'dueDate') return updateTaskFields(task, { dueDate: value || null }, actor);

  const current = task.assignees.map(String);
  if (action === 'assign') {
    if (current.includes(String(value))) throw badRequest('Already assigned');
    return setAssignees(task, project, [...current, value], actor);
  }
  if (action === 'unassign') {
    if (!current.includes(String(value))) throw badRequest('Was not assigned');
    return setAssignees(task, project, current.filter((id) => id !== String(value)), actor);
  }
}



export async function bulkUpdate(req, res) {
  const { taskIds, action, value } = req.body;
  if (!Array.isArray(taskIds) || taskIds.length === 0) throw badRequest('Select at least one task');
  if (taskIds.length > 100) throw badRequest('At most 100 tasks at a time');
  if (!ACTIONS.includes(action)) throw badRequest(`Action must be one of: ${ACTIONS.join(', ')}`);
  if (action !== 'dueDate' && !value) throw badRequest('A value is required for this action');

  const results = [];
  
  
  for (const taskId of taskIds) {
    let title = null;
    try {
      const { task, project } = await getVisibleTask(req.user, taskId);
      title = task.title;
      await applyAction(task, project, action, value, req.user);
      results.push({ taskId, title, ok: true });
    } catch (err) {
      if (!err.status) console.error(err);
      const error = err.status ? err.message : 'Unexpected error';
      results.push({ taskId, title, ok: false, error });
    }
  }

  const succeeded = results.filter((r) => r.ok).length;
  res.json({ succeeded, failed: results.length - succeeded, results });
}
