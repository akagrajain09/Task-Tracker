import Project from '../models/Project.js';
import { notFound } from '../utils/httpError.js';

export const isManager = (user) => user.role === 'manager';


export function canSeeProject(user, project) {
  return isManager(user) || project.members.some((id) => id.equals(user._id));
}



export async function getVisibleProject(user, projectId) {
  const project = await Project.findById(projectId);
  if (!project || !canSeeProject(user, project)) throw notFound('Project not found');
  return project;
}


export async function visibleProjectIds(user, { includeArchived = false } = {}) {
  const filter = isManager(user) ? {} : { members: user._id };
  if (!includeArchived) filter.archived = false;
  const projects = await Project.find(filter).select('_id');
  return projects.map((p) => p._id);
}
