import Task from '../models/Task.js';
import { badRequest } from '../utils/httpError.js';
import { getVisibleProject } from '../services/access.js';
import { getVisibleTask, checkBlockers } from '../services/taskService.js';

const EDITABLE = ['title', 'description', 'priority', 'dueDate', 'blockedBy'];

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
  res.status(201).json(task);
}

export async function getTask(req, res) {
  const { task } = await getVisibleTask(req.user, req.params.id);
  await task.populate([
    { path: 'project', select: 'key name' },
    { path: 'blockedBy', select: 'title status' },
    { path: 'createdBy', select: 'name' },
  ]);
  res.json(task);
}

export async function updateTask(req, res) {
  const { task } = await getVisibleTask(req.user, req.params.id);

  for (const field of EDITABLE) {
    if (req.body[field] === undefined) continue;
    if (field === 'blockedBy') {
      task.blockedBy = await checkBlockers(task.project, req.body.blockedBy, task._id);
    } else if (field === 'dueDate') {
      task.dueDate = req.body.dueDate || null;
    } else {
      task[field] = req.body[field];
    }
  }

  await task.save();
  res.json(task);
}

export async function deleteTask(req, res) {
  const { task } = await getVisibleTask(req.user, req.params.id);
  await Task.updateMany({ blockedBy: task._id }, { $pull: { blockedBy: task._id } });
  await task.deleteOne();
  res.json({ ok: true });
}
