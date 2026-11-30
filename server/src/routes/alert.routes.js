import { Router } from 'express';
import { listAlerts, countAlerts, dismissAlert } from '../controllers/alert.controller.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.get('/', listAlerts);
router.get('/count', countAlerts);
router.post('/:taskId/dismiss', dismissAlert);

export default router;
