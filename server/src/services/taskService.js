import mongoose from 'mongoose';
import Task from '../models/Task.js';
import Project from '../models/Project.js';
import Activity from '../models/Activity.js';
import { canSeeProject } from './access.js';
import { badRequest, notFound } from '../utils/httpError.js';
import { STATUS_LABELS, transitionError } from './taskStatus.js';


export async function getVisibleTask(user, taskId) {
  if (!mongoose.isValidObjectId(taskId)) throw notFound('Task not found');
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

export function logActivity(task, actor, data) {
  return Activity.create({ task: task._id, project: task.project, actor: actor._id, ...data });
}


async function displayValue(field, value) {
  if (value === null || value === undefined || value === '') return null;
  if (field === 'dueDate') return new Date(value).toISOString().slice(0, 10);
  if (field === 'blockedBy') {
    if (value.length === 0) return null;
    const tasks = await Task.find({ _id: { $in: value } }).select('title');
    return tasks.map((t) => t.title).join(', ');
  }
  return String(value);
}

export const EDITABLE_FIELDS = ['title', 'description', 'priority', 'dueDate', 'blockedBy'];



export async function updateTaskFields(task, changes, actor) {
  const log = [];

  for (const field of EDITABLE_FIELDS) {
    if (changes[field] === undefined) continue;

    let value = changes[field];
    if (field === 'blockedBy') value = await checkBlockers(task.project, value, task._id);
    if (field === 'dueDate') value = value || null;

    const from = await displayValue(field, task[field]);
    const to = await displayValue(field, value);
    if (from === to) continue;

    task[field] = value;
    log.push({ type: 'field_change', field, from, to });

    
    
    if (field === 'dueDate') task.alertDismissedBy = [];
  }

  await task.save(); 
  for (const entry of log) await logActivity(task, actor, entry);
  return task;
}


export function unfinishedBlockers(task) {
  if (!task.blockedBy.length) return [];
  return Task.find({ _id: { $in: task.blockedBy }, status: { $ne: 'done' } }).select('title');
}


export async function changeStatus(task, to, actor) {
  const blockers = await unfinishedBlockers(task);
  const error = transitionError(task, to, blockers);
  if (error) throw badRequest(error);

  const from = task.status;
  if (to === 'blocked') task.blockedFrom = from;
  if (from === 'blocked') task.blockedFrom = null;
  task.completedAt = to === 'done' ? new Date() : null;
  task.status = to;
  await task.save();

  await logActivity(task, actor, {
    type: 'field_change',
    field: 'status',
    from: STATUS_LABELS[from],
    to: STATUS_LABELS[to],
  });
  return task;
}



export async function setAssignees(task, project, userIds, actor) {
  const next = [...new Set(userIds.map(String))];
  const notMembers = next.filter((id) => !project.members.some((m) => m.equals(id)));
  if (notMembers.length > 0) throw badRequest('Only members of the project can be assigned');

  const current = task.assignees.map(String);
  const added = next.filter((id) => !current.includes(id));
  const removed = current.filter((id) => !next.includes(id));
  if (added.length === 0 && removed.length === 0) return task;

  task.assignees = next;
  await task.save();

  for (const user of added) await logActivity(task, actor, { type: 'assigned', user });
  for (const user of removed) await logActivity(task, actor, { type: 'unassigned', user });
  return task;
}
