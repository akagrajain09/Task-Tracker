import Task from '../models/Task.js';
import Activity from '../models/Activity.js';
import { badRequest } from '../utils/httpError.js';
import { getVisibleProject } from '../services/access.js';
import {
  getVisibleTask,
  checkBlockers,
  updateTaskFields,
  logActivity,
  changeStatus,
  setAssignees,
} from '../services/taskService.js';
import { legalMoves, STATUS_LABELS } from '../services/taskStatus.js';
import { toCsv } from '../utils/csv.js';
import { buildTaskFilter, buildSort, buildPaging } from '../services/taskQuery.js';



export async function listTasks(req, res) {
  const filter = await buildTaskFilter(req.user, req.query);
  const { page, limit, skip } = buildPaging(req.query);

  const [items, total] = await Promise.all([
    Task.find(filter)
      .sort(buildSort(req.query))
      .skip(skip)
      .limit(limit)
      .populate('project', 'key name')
      .populate('assignees', 'name'),
    Task.countDocuments(filter),
  ]);

  res.json({ items, total, page, limit, pages: Math.ceil(total / limit) });
}


export async function listProjectTasks(req, res) {
  const project = await getVisibleProject(req.user, req.params.id);
  const tasks = await Task.find({ project: project._id }).sort('-updatedAt');
  res.json(tasks);
}


export async function createTask(req, res) {
  const project = await getVisibleProject(req.user, req.params.id);
  if (project.archived) throw badRequest('Restore the project before adding tasks');

  const { title, description, priority, dueDate } = req.body;
  const blockedBy = await checkBlockers(project._id, req.body.blockedBy);

  const task = await Task.create({
    project: project._id,
    title,
    description,
    priority,
    dueDate: dueDate || null,
    blockedBy,
    createdBy: req.user._id,
  });
  await logActivity(task, req.user, { type: 'created' });
  res.status(201).json(task);
}


export async function getTask(req, res) {
  const { task } = await getVisibleTask(req.user, req.params.id);
  await task.populate([
    { path: 'project', select: 'key name' },
    { path: 'blockedBy', select: 'title status' },
    { path: 'createdBy', select: 'name' },
    { path: 'assignees', select: 'name email' },
  ]);
  
  const unfinished = task.blockedBy.filter((b) => b.status !== 'done');
  const moves = legalMoves(task, unfinished);
  res.json({ ...task.toJSON(), allowedMoves: moves });
}


export async function updateTask(req, res) {
  const { task } = await getVisibleTask(req.user, req.params.id);
  await updateTaskFields(task, req.body, req.user);
  res.json(task);
}


export async function updateStatus(req, res) {
  const { task } = await getVisibleTask(req.user, req.params.id);
  await changeStatus(task, req.body.status, req.user);
  res.json(task);
}


export async function updateAssignees(req, res) {
  const { task, project } = await getVisibleTask(req.user, req.params.id);
  await setAssignees(task, project, req.body.assignees || [], req.user);
  res.json(task);
}


export async function deleteTask(req, res) {
  const { task } = await getVisibleTask(req.user, req.params.id);
  await Task.updateMany({ blockedBy: task._id }, { $pull: { blockedBy: task._id } });
  await task.deleteOne();
  res.json({ ok: true });
}


export async function getTimeline(req, res) {
  const { task } = await getVisibleTask(req.user, req.params.id);
  const entries = await Activity.find({ task: task._id })
    .sort('createdAt')
    .populate('actor', 'name')
    .populate('user', 'name');
  res.json(entries);
}


export async function addComment(req, res) {
  const { task } = await getVisibleTask(req.user, req.params.id);
  const text = (req.body.text || '').trim();
  if (!text) throw badRequest('Comment cannot be empty');

  const entry = await logActivity(task, req.user, { type: 'comment', text });
  res.status(201).json(entry);
}


export async function exportTasks(req, res) {
  const filter = await buildTaskFilter(req.user, req.query);
  const tasks = await Task.find(filter)
    .sort(buildSort(req.query))
    .limit(5000)
    .populate('project', 'key')
    .populate('assignees', 'name');

  const date = (d) => (d ? d.toISOString().slice(0, 10) : '');
  const rows = tasks.map((t) => [
    t.project?.key,
    t.title,
    STATUS_LABELS[t.status],
    t.priority,
    t.assignees.map((u) => u.name).join('; '),
    date(t.dueDate),
    date(t.updatedAt),
  ]);
  const csv = toCsv(['Project', 'Title', 'Status', 'Priority', 'Assignees', 'Due date', 'Updated'], rows);

  res.attachment(`tasks-${date(new Date())}.csv`);
  res.type('text/csv').send(csv);
}
