import { Router } from 'express';
import { saveProgress, getBatchProgress, getBatchAnalytics, getStreak } from '../controllers/progress.controller';
import { protect } from '../middleware/authMiddleware';

const router = Router();

router.post('/', protect, saveProgress);
router.get('/streak/:studentId', protect, getStreak);
router.get('/:batchId', protect, getBatchProgress);
router.get('/analytics/:batchId', protect, getBatchAnalytics);

export default router;
