import { Router } from 'express';
import { getAIResponse, getChatHistory } from '../controllers/ai.controller';
import { protect } from '../middleware/authMiddleware';

const router = Router();

router.use(protect);
router.post('/', getAIResponse);
router.get('/history', getChatHistory);

export default router;
