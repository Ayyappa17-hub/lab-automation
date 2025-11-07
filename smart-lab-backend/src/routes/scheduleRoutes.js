import express from 'express';
import { getSchedule, updateSchedule, addEvent } from '../controllers/scheduleController.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

router.use(verifyToken);

router.get('/:labId', getSchedule);
router.put('/:labId', updateSchedule);
router.post('/:labId/events', addEvent);

export default router;