import { Router } from 'express';
import { sendNotification, getMyNotifications, markAsRead, deleteNotification } from '../controllers/notification.controller';
import { protect, authorize } from '../middleware/authMiddleware';

const router = Router();

router.post('/send', protect, authorize('admin', 'hod'), sendNotification);
router.get('/my', protect, authorize('student'), getMyNotifications);
router.put('/read/:id', protect, authorize('student'), markAsRead);
router.delete('/:id', protect, deleteNotification);

export default router;
