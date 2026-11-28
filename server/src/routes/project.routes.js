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
import { requireAuth, requireManager } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.get('/', listProjects);
router.get('/:id', getProject);

router.post('/', requireManager, createProject);
router.patch('/:id', requireManager, updateProject);
router.post('/:id/archive', requireManager, archiveProject);
router.post('/:id/restore', requireManager, restoreProject);

router.post('/:id/members', requireManager, addMember);
router.delete('/:id/members/:userId', requireManager, removeMember);

export default router;
