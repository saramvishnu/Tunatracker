import { Router } from 'express';
import {
    getBatchMembers,
    submitProposal,
    createTask,
    assignTask,
    updateTaskProgress,
    getMyTasks,
    getDashboardData
} from '../controllers/student.controller';
import { protect, authorize } from '../middleware/authMiddleware';

const router = Router();

// All routes are protected and restricted to Student
router.use(protect);
router.use(authorize('student'));

router.get('/batch-members', getBatchMembers);
router.post('/proposals', submitProposal);
router.post('/tasks', createTask);
router.patch('/tasks/assign', assignTask);
router.patch('/tasks/progress', updateTaskProgress);
router.get('/tasks/my', getMyTasks);
router.get('/dashboard', getDashboardData);

export default router;
