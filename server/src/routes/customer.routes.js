import express from 'express';
import {
  registerOrLoginCustomer,
  getCardByToken,
  getSalonCustomers,
  getCustomerDetails,
  updateCustomerStatus,
} from '../controllers/customer.controller.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/roleCheck.js';

const router = express.Router();

// Public routes for customer mobile/QR experience
router.post('/register-or-login', registerOrLoginCustomer);
router.get('/card/:token', getCardByToken);

// Salon Owner Protected routes
router.get('/salon-customers', protect, authorize('salon_owner', 'superadmin', 'staff'), getSalonCustomers);
router.get('/:customerId', protect, authorize('salon_owner', 'superadmin', 'staff'), getCustomerDetails);
router.put('/:customerId', protect, authorize('salon_owner', 'superadmin', 'staff'), updateCustomerStatus);

export default router;
