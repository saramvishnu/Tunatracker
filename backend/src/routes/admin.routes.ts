import { Router } from 'express';
import { getAllHODs, deleteHOD, getAdminStats } from '../controllers/admin.controller';
import { protect, authorize } from '../middleware/authMiddleware';

const router = Router();

// All routes are protected and restricted to Admin
router.use(protect);
router.use(authorize('admin'));

router.get('/hods', getAllHODs);
router.delete('/hods/:id', deleteHOD);
router.get('/stats', getAdminStats);

export default router;
