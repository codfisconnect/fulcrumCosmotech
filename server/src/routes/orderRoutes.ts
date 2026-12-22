import { Router } from 'express';
import { Role } from '@prisma/client';
import { create, list, getOne, cancel, setStatus } from '../controllers/orderController.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);
router.post('/', create);
router.get('/', list);
router.get('/:id', getOne);
router.post('/:id/cancel', cancel);
router.put('/:id/status', requireRole([Role.ADMIN, Role.STAFF]), setStatus);

export default router;
