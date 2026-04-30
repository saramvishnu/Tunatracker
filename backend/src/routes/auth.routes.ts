import { Router } from 'express';
import { login, createHOD, createStudent, createAdmin, resetPassword } from '../controllers/auth.controller';
import { protect, authorize } from '../middleware/authMiddleware';


const router = Router();

router.post('/login', login);
router.post('/reset-password', resetPassword);

// Only Admin can create HOD accounts
router.post('/create-hod', protect, authorize('admin'), createHOD);
router.post('/create-student', createStudent);
router.post('/create-admin', createAdmin);
export default router;
