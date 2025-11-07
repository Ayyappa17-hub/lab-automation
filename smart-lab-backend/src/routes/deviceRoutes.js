import express from 'express';
import { getDevices, controlDevice, controlAllDevices } from '../controllers/deviceController.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

router.use(verifyToken);

router.get('/:labId/devices', getDevices);
router.post('/:labId/devices/:deviceId/control', controlDevice);
router.post('/:labId/devices/control-all', controlAllDevices);

export default router;