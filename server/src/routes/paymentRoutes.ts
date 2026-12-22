import { Router } from 'express';
import { createOrder, verify, webhook } from '../controllers/paymentController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.post('/create-order', authenticate, createOrder);
router.post('/verify', authenticate, verify);
router.post('/webhook', webhook);

export default router;
