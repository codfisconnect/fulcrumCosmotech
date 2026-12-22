import { Router } from 'express';
import { Role } from '@prisma/client';
import {
  list,
  getById,
  getBySlug,
  create,
  update,
  addVariant,
  editVariant,
  getStock,
  postStockAdjustment,
  uploadImages,
  removeImage,
} from '../controllers/productController.js';
import { authenticate, optionalAuth, requireRole } from '../middleware/auth.js';
import { imageUpload } from '../middleware/upload.js';

const router = Router();
const requireCatalogManager = [authenticate, requireRole([Role.ADMIN, Role.STAFF])];

router.get('/', optionalAuth, list);
router.get('/slug/:slug', optionalAuth, getBySlug);
router.get('/:id', optionalAuth, getById);

router.post('/', ...requireCatalogManager, create);
router.put('/:id', ...requireCatalogManager, update);

router.post('/:id/variants', ...requireCatalogManager, addVariant);
router.put('/:id/variants/:variantId', ...requireCatalogManager, editVariant);

router.get('/:id/stock', ...requireCatalogManager, getStock);
router.post('/:id/stock/adjust', ...requireCatalogManager, postStockAdjustment);

router.post('/:id/images', ...requireCatalogManager, imageUpload.array('images', 5), uploadImages);
router.delete('/:id/images/:imageId', ...requireCatalogManager, removeImage);

export default router;
