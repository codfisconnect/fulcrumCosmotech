import { Router } from 'express';
import { Role } from '@prisma/client';
import {
  register,
  login,
  getProfile,
  updateProfile,
  changePassword,
  verifyAdminAccess,
} from '../controllers/authController.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = Router();

router.post('/register', register);
router.post('/login', login);

router.get('/profile', authenticate, getProfile);
router.put('/profile', authenticate, updateProfile);
router.put('/change-password', authenticate, changePassword);

// Protected RBAC verification route for ADMIN role
router.get('/admin/check', authenticate, requireRole([Role.ADMIN]), verifyAdminAccess);

export default router;
