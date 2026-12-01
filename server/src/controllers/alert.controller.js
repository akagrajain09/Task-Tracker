import Task from '../models/Task.js';
import { visibleProjectIds } from '../services/access.js';
import { getVisibleTask } from '../services/taskService.js';
import { badRequest, forbidden } from '../utils/httpError.js';
import { overdueFilter, startOfToday } from '../utils/dates.js';


async function alertFilter(user) {
  const projectIds = await visibleProjectIds(user);
  return {
    project: { $in: projectIds },
    ...overdueFilter(),
    alertDismissedBy: { $ne: user._id },
  };
}

const isAssigned = (task, user) => task.assignees.some((a) => (a._id || a).equals(user._id));


export async function listAlerts(req, res) {
  const filter = await alertFilter(req.user);
  const [tasks, total] = await Promise.all([
    Task.find(filter)
      .sort({ dueDate: 1, _id: 1 })
      .limit(100)
      .populate('project', 'key name')
      .populate('assignees', 'name'),
    Task.countDocuments(filter),
  ]);

  const today = startOfToday();
  const items = tasks.map((task) => ({
    ...task.toJSON(),
    daysOverdue: Math.round((today - task.dueDate) / (24 * 60 * 60 * 1000)),
    canDismiss: isAssigned(task, req.user),
  }));
  res.json({ items, total });
}


export async function countAlerts(req, res) {
  const count = await Task.countDocuments(await alertFilter(req.user));
  res.json({ count });
}


export async function dismissAlert(req, res) {
  const { task } = await getVisibleTask(req.user, req.params.taskId);
  if (!isAssigned(task, req.user)) {
    throw forbidden('You can only dismiss alerts for tasks you are assigned to');
  }
  
  const overdue = task.status !== 'done' && task.dueDate && task.dueDate < startOfToday();
  if (!overdue) throw badRequest('This task is not overdue');

  
  
  await Task.updateOne(
    { _id: task._id },
    { $addToSet: { alertDismissedBy: req.user._id } },
    { timestamps: false }
  );
  res.json({ ok: true });
}
