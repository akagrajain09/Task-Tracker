import { Router } from 'express';
import {
  listProjects,
  getProject,
  createProject,
  updateProject,
  archiveProject,
  restoreProject,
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

export default router;
