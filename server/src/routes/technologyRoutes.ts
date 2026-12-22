import { Router } from 'express';
import { Role } from '@prisma/client';
import { list, getOne, create, update } from '../controllers/technologyController.js';
import { authenticate, optionalAuth, requireRole } from '../middleware/auth.js';

const router = Router();
const requireCatalogManager = [authenticate, requireRole([Role.ADMIN, Role.STAFF])];

router.get('/', optionalAuth, list);
router.get('/:idOrSlug', optionalAuth, getOne);

router.post('/', ...requireCatalogManager, create);
router.put('/:id', ...requireCatalogManager, update);

export default router;
