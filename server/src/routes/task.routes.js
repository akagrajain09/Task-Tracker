import { Router } from 'express';
import {
  listTasks,
  exportTasks,
  getTask,
  updateTask,
  deleteTask,
  updateStatus,
  updateAssignees,
  getTimeline,
  addComment,
} from '../controllers/task.controller.js';
import { bulkUpdate } from '../controllers/bulk.controller.js';
import { requireAuth, requireManager } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.get('/', listTasks);
router.get('/export', exportTasks); 
router.post('/bulk', bulkUpdate);
router.get('/:id', getTask);
router.patch('/:id', updateTask);
router.post('/:id/status', updateStatus);
router.put('/:id/assignees', updateAssignees);
router.delete('/:id', requireManager, deleteTask);


router.get('/:id/timeline', getTimeline);
router.post('/:id/comments', addComment);

export default router;
