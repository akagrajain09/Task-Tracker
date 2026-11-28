import Task from '../models/Task.js';
import Project from '../models/Project.js';
import { canSeeProject } from './access.js';
import { badRequest, notFound } from '../utils/httpError.js';

export async function getVisibleTask(user, taskId) {
  const task = await Task.findById(taskId);
  if (!task) throw notFound('Task not found');
  const project = await Project.findById(task.project);
  if (!project || !canSeeProject(user, project)) throw notFound('Task not found');
  return { task, project };
}

export async function checkBlockers(projectId, blockerIds = [], taskId = null) {
  const ids = [...new Set(blockerIds.map(String))];
  if (taskId && ids.includes(String(taskId))) throw badRequest('A task cannot block itself');

  const blockers = await Task.find({ _id: { $in: ids } });
  if (blockers.length !== ids.length) throw badRequest('Some blocking tasks do not exist');
  if (blockers.some((b) => !b.project.equals(projectId))) {
    throw badRequest('Blocking tasks must be in the same project');
  }
  if (taskId && blockers.some((b) => b.blockedBy.some((id) => id.equals(taskId)))) {
    throw badRequest('That would create a loop: a blocking task is already blocked by this task');
  }
  return ids;
}
