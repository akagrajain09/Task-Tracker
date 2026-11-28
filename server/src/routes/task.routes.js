import { Router } from 'express';
import { getTask, updateTask, deleteTask } from '../controllers/task.controller.js';
import { requireAuth, requireManager } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.get('/:id', getTask);
router.patch('/:id', updateTask);
router.delete('/:id', requireManager, deleteTask);

export default router;
