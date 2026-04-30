import { Router } from 'express';
import {
    createStudent,
    createBatch,
    addStudentToBatch,
    getProposals,
    updateProposalStatus,
    getBatchTasks,
    getBatchStatistics,
    getMyBatches,
    getHodDashboardStats,
    getAllStudents,
    getBatchProgress,
    getAllGuides,
    getGuidesWithBatches,
    deleteGuide,
    assignGuide,
    createGuide,
    assignOrUpdateMarks,
    getMarksForBatch,
    getAllMarks
} from '../controllers/hod.controller';
import { protect, authorize } from '../middleware/authMiddleware';

const router = Router();

// All routes are protected and restricted to HOD
router.use(protect);
router.use(authorize('hod'));

router.post('/students', createStudent);
router.get('/students/all', getAllStudents);
router.post('/guides', createGuide);
router.get('/guides', getAllGuides);
router.get('/guides-with-batches', getGuidesWithBatches);
router.delete('/guides/:id', deleteGuide);
router.post('/batches', createBatch);
router.post('/batches/add-student', addStudentToBatch);
router.put('/assign-guide', assignGuide);
router.get('/proposals', getProposals);
router.patch('/proposals/:id', updateProposalStatus);
router.get('/batches/:batchId/tasks', getBatchTasks);
router.get('/batches/:batchId/stats', getBatchStatistics);
router.get('/batches/my', getMyBatches);
router.get('/dashboard', getHodDashboardStats);
router.get('/batch-progress', getBatchProgress);
router.post('/marks', assignOrUpdateMarks);
router.get('/marks', getAllMarks);
router.get('/marks/:batchId', getMarksForBatch);

export default router;
