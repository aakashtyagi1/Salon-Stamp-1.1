import express from 'express';
import { getPublicSalonBySlug, submitContact } from '../controllers/public.controller.js';

const router = express.Router();

router.get('/salon/:slug', getPublicSalonBySlug);
router.post('/contact', submitContact);

export default router;
