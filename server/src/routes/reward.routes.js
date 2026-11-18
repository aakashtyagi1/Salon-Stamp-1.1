import express from 'express';
import {
  getSalonRewards,
  createReward,
  updateReward,
  deleteReward,
  redeemRewardCode,
  getSalonRedemptions,
} from '../controllers/reward.controller.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/roleCheck.js';

const router = express.Router();

router.use(protect);
router.use(authorize('salon_owner', 'superadmin', 'staff'));

router.get('/salon-rewards', getSalonRewards);
router.post('/', createReward);
router.put('/:rewardId', updateReward);
router.delete('/:rewardId', deleteReward);
router.post('/redeem', redeemRewardCode);
router.get('/redemptions', getSalonRedemptions);

export default router;
