import { Router } from 'express';
import {
  listProjects,
  getProject,
  createProject,
  updateProject,
  archiveProject,
  restoreProject,
  addMember,
  removeMember,
} from '../controllers/project.controller.js';
import { listProjectTasks, createTask } from '../controllers/task.controller.js';
import { requireAuth, requireManager } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.get('/', listProjects);
router.get('/:id', getProject);


router.get('/:id/tasks', listProjectTasks);
router.post('/:id/tasks', createTask);


router.post('/', requireManager, createProject);
router.patch('/:id', requireManager, updateProject);
router.post('/:id/archive', requireManager, archiveProject);
router.post('/:id/restore', requireManager, restoreProject);


router.post('/:id/members', requireManager, addMember);
router.delete('/:id/members/:userId', requireManager, removeMember);

export default router;
