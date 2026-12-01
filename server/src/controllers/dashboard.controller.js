import Task, { STATUSES } from '../models/Task.js';
import User from '../models/User.js';
import { visibleProjectIds } from '../services/access.js';
import { DAY, startOfToday, startOfWeek, overdueFilter } from '../utils/dates.js';

const WEEKS = 8;




export async function getDashboard(req, res) {
  const projectIds = await visibleProjectIds(req.user);
  const inScope = { project: { $in: projectIds } };
  const open = { ...inScope, status: { $ne: 'done' } };

  const now = new Date();
  const today = startOfToday(now);
  const weekStart = startOfWeek(now);
  const weekEnd = new Date(weekStart.getTime() + 7 * DAY);
  const chartStart = new Date(weekStart.getTime() - (WEEKS - 1) * 7 * DAY);

  const [openTasks, overdue, dueThisWeek, completedThisWeek, statusRows, assigneeRows, weekRows] =
    await Promise.all([
      Task.countDocuments(open),
      Task.countDocuments({ ...inScope, ...overdueFilter(now) }),
      Task.countDocuments({ ...open, dueDate: { $gte: today, $lt: weekEnd } }),
      Task.countDocuments({ ...inScope, completedAt: { $gte: weekStart } }),

      Task.aggregate([{ $match: inScope }, { $group: { _id: '$status', count: { $sum: 1 } } }]),

      
      
      Task.aggregate([
        { $match: open },
        { $unwind: { path: '$assignees', preserveNullAndEmptyArrays: true } },
        { $group: { _id: '$assignees', count: { $sum: 1 } } },
      ]),

      
      Task.aggregate([
        { $match: { ...inScope, completedAt: { $gte: chartStart } } },
        {
          $group: {
            _id: { $dateTrunc: { date: '$completedAt', unit: 'week', startOfWeek: 'monday' } },
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

  
  const byStatus = STATUSES.map((status) => ({
    status,
    count: statusRows.find((r) => r._id === status)?.count || 0,
  }));

  
  const users = await User.find({ _id: { $in: assigneeRows.map((r) => r._id).filter(Boolean) } });
  const byAssignee = assigneeRows
    .map((r) => ({
      userId: r._id,
      name: r._id ? users.find((u) => u._id.equals(r._id))?.name || 'Unknown' : 'Unassigned',
      count: r.count,
    }))
    .sort((a, b) => b.count - a.count);

  
  const completionsByWeek = [];
  for (let i = 0; i < WEEKS; i++) {
    const week = new Date(chartStart.getTime() + i * 7 * DAY);
    const row = weekRows.find((r) => r._id.getTime() === week.getTime());
    completionsByWeek.push({ weekStart: week.toISOString().slice(0, 10), count: row?.count || 0 });
  }

  res.json({
    openTasks,
    overdue,
    dueThisWeek,
    completedThisWeek,
    byStatus,
    byAssignee,
    completionsByWeek,
  });
}
