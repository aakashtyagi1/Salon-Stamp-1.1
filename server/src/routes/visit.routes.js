import express from 'express';
import {
  requestVisitStamp,
  approveVisit,
  rejectVisit,
  quickIssueStamp,
  getSalonVisits,
} from '../controllers/visit.controller.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/roleCheck.js';

const router = express.Router();

// Customer can request stamp with their card token
router.post('/request', requestVisitStamp);

// Salon Owner Protected routes
router.use(protect);
router.use(authorize('salon_owner', 'superadmin', 'staff'));

router.get('/salon-visits', getSalonVisits);
router.post('/quick-stamp', quickIssueStamp);
router.post('/:visitId/approve', approveVisit);
router.post('/:visitId/reject', rejectVisit);

export default router;
