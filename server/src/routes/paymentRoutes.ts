import { Router } from 'express';
import { Role } from '@prisma/client';
import { createOrder, verify, webhook, refund } from '../controllers/paymentController.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = Router();

router.post('/create-order', authenticate, createOrder);
router.post('/verify', authenticate, verify);
router.post('/webhook', webhook);
router.post('/refunds', authenticate, requireRole([Role.ADMIN]), refund);

export default router;
