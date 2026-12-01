import mongoose from 'mongoose';
import { visibleProjectIds } from './access.js';
import { STATUS_LABELS } from './taskStatus.js';
import { PRIORITIES } from '../models/Task.js';
import { overdueFilter } from '../utils/dates.js';

const SORT_FIELDS = { dueDate: 'dueDate', priority: 'priorityRank', updatedAt: 'updatedAt' };

const isId = (value) => mongoose.isValidObjectId(value);


const MATCH_NOTHING = { _id: { $exists: false } };

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');




export async function buildTaskFilter(user, query) {
  const conditions = [];

  
  const projectIds = await visibleProjectIds(user);
  if (query.project) {
    const allowed = projectIds.some((id) => id.equals(query.project));
    conditions.push(allowed ? { project: query.project } : MATCH_NOTHING);
  } else {
    conditions.push({ project: { $in: projectIds } });
  }

  if (query.q) {
    const regex = new RegExp(escapeRegex(query.q.trim()), 'i');
    conditions.push({ $or: [{ title: regex }, { description: regex }] });
  }
  if (query.status && STATUS_LABELS[query.status]) conditions.push({ status: query.status });
  if (query.priority && PRIORITIES.includes(query.priority)) {
    conditions.push({ priority: query.priority });
  }
  if (query.assignee) {
    const assignee = query.assignee === 'me' ? user._id : query.assignee;
    conditions.push(isId(assignee) ? { assignees: assignee } : MATCH_NOTHING);
  }
  if (query.overdue === 'true') {
    conditions.push(overdueFilter());
  }

  return { $and: conditions };
}


export function buildSort(query) {
  const field = SORT_FIELDS[query.sort] || 'updatedAt';
  const direction = query.order === 'asc' ? 1 : -1;
  return { [field]: direction, _id: direction }; 
}

export function buildPaging(query) {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 20));
  return { page, limit, skip: (page - 1) * limit };
}
