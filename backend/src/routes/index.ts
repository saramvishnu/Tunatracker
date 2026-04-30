import { Router } from 'express';
import { testRoute } from '../controllers/test.controller';
import authRoutes from './auth.routes';
import studentRoutes from './student.routes';
import mentorRoutes from './hod.routes';
import adminRoutes from './admin.routes';
import notificationRoutes from './notification.routes';
import aiRoutes from './ai.routes';
import progressRoutes from './progress.routes';

const router = Router();

// Define API routes
router.use('/auth', authRoutes);
router.use('/admin', adminRoutes);
router.use('/hod', mentorRoutes);
router.use('/student', studentRoutes);
router.use('/notifications', notificationRoutes);
router.use('/ai', aiRoutes);
router.use('/progress', progressRoutes);
router.get('/test', testRoute);

export default router;
