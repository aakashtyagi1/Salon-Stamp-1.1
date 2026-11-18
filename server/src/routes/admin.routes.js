import express from 'express';
import {
  getAdminStats,
  getAllSalons,
  toggleSalonStatus,
  getGlobalVisits,
} from '../controllers/admin.controller.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/roleCheck.js';

const router = express.Router();

router.use(protect);
router.use(authorize('superadmin'));

router.get('/stats', getAdminStats);
router.get('/salons', getAllSalons);
router.patch('/salons/:salonId/toggle-status', toggleSalonStatus);
router.get('/visits', getGlobalVisits);

export default router;
