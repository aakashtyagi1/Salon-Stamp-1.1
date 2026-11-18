import express from 'express';
import { registerSalonOwner, login, getMe } from '../controllers/auth.controller.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/register-salon', registerSalonOwner);
router.post('/login', login);
router.get('/me', protect, getMe);

export default router;
