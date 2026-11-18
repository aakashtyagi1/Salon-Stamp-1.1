import express from 'express';
import {
  getMySalon,
  updateMySalon,
  getSalonQR,
  getSalonStats,
  updateServices,
} from '../controllers/salon.controller.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/roleCheck.js';

const router = express.Router();

router.use(protect);
router.use(authorize('salon_owner', 'superadmin', 'staff'));

router.get('/my-salon', getMySalon);
router.put('/my-salon', updateMySalon);
router.get('/my-salon/qr', getSalonQR);
router.get('/my-salon/stats', getSalonStats);
router.post('/my-salon/services', updateServices);

export default router;
