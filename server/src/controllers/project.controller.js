import Project from '../models/Project.js';
import User from '../models/User.js';
import { badRequest } from '../utils/httpError.js';
import Task from '../models/Task.js';
import { getVisibleProject, isManager } from '../services/access.js';
import { setAssignees } from '../services/taskService.js';

async function checkOwner(ownerId) {
  const owner = await User.findById(ownerId);
  if (!owner) throw badRequest('Owner must be an existing user');
}



export async function listProjects(req, res) {
  const filter = { archived: req.query.archived === 'true' };
  if (!isManager(req.user)) filter.members = req.user._id;

  const projects = await Project.find(filter).populate('owner', 'name').sort('key');
  res.json(projects);
}

export async function getProject(req, res) {
  const project = await getVisibleProject(req.user, req.params.id);
  await project.populate([
    { path: 'owner', select: 'name email' },
    { path: 'members', select: 'name email role' },
  ]);
  res.json(project);
}

export async function createProject(req, res) {
  const { key, name, description } = req.body;
  const owner = req.body.owner || req.user._id;
  await checkOwner(owner);

  const project = await Project.create({ key, name, description, owner });
  res.status(201).json(project);
}

export async function updateProject(req, res) {
  const project = await getVisibleProject(req.user, req.params.id);
  const { key, name, description, owner } = req.body;

  if (owner !== undefined) {
    await checkOwner(owner);
    project.owner = owner;
  }
  if (key !== undefined) project.key = key;
  if (name !== undefined) project.name = name;
  if (description !== undefined) project.description = description;

  await project.save();
  res.json(project);
}


export async function archiveProject(req, res) {
  const project = await getVisibleProject(req.user, req.params.id);
  project.archived = true;
  await project.save();
  res.json(project);
}

export async function restoreProject(req, res) {
  const project = await getVisibleProject(req.user, req.params.id);
  project.archived = false;
  await project.save();
  res.json(project);
}


export async function addMember(req, res) {
  const project = await getVisibleProject(req.user, req.params.id);
  const user = await User.findById(req.body.userId);
  if (!user) throw badRequest('User not found');

  if (!project.members.some((id) => id.equals(user._id))) {
    project.members.push(user._id);
    await project.save();
  }
  res.json(project);
}



export async function removeMember(req, res) {
  const project = await getVisibleProject(req.user, req.params.id);
  const { userId } = req.params;
  if (project.owner.equals(userId)) throw badRequest('The project owner cannot be removed');

  project.members = project.members.filter((id) => !id.equals(userId));
  await project.save();

  const tasks = await Task.find({ project: project._id, assignees: userId });
  for (const task of tasks) {
    const remaining = task.assignees.filter((id) => !id.equals(userId));
    await setAssignees(task, project, remaining, req.user);
  }
  res.json(project);
}
