import { Router } from 'express';
import { Role } from '@prisma/client';
import { list, getBySlug, create, update, remove } from '../controllers/categoryController.js';
import { authenticate, optionalAuth, requireRole } from '../middleware/auth.js';

const router = Router();
const requireCatalogManager = [authenticate, requireRole([Role.ADMIN, Role.STAFF])];

router.get('/', optionalAuth, list);
router.get('/:slug', optionalAuth, getBySlug);

router.post('/', ...requireCatalogManager, create);
router.put('/:id', ...requireCatalogManager, update);
router.delete('/:id', ...requireCatalogManager, remove);

export default router;
