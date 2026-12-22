import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import {
  registerUser,
  loginUser,
  getUserProfile,
  updateUserProfile,
  changeUserPassword,
} from '../services/authService.js';
import { sendSuccess } from '../utils/response.js';
import { HttpError } from '../middleware/errorHandler.js';

const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters long.')
  .max(128, 'Password is too long.');

const registerSchema = z.object({
  email: z.string().trim().email('Please provide a valid email address.').max(255),
  password: passwordSchema,
  fullName: z.string().trim().min(2, 'Full name is required.').max(120),
  phone: z.string().trim().max(30).optional(),
  clinicName: z.string().trim().max(150).optional(),
});

const loginSchema = z.object({
  email: z.string().trim().email('Please provide a valid email address.').max(255),
  password: z.string().min(1, 'Password is required.').max(128),
});

const updateProfileSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Full name must be at least 2 characters.').max(120).optional(),
    phone: z.string().trim().max(30).nullable().optional(),
    clinicName: z.string().trim().max(150).nullable().optional(),
  })
  .refine(
    (data) =>
      data.fullName !== undefined ||
      data.phone !== undefined ||
      data.clinicName !== undefined,
    { message: 'At least one profile field must be provided.' }
  );

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required.').max(128),
  newPassword: passwordSchema,
});

export async function register(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsed = registerSchema.parse(req.body);
    const result = await registerUser(parsed);
    sendSuccess(res, result, 'Registration successful.', 201);
  } catch (error) {
    next(error);
  }
}

export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsed = loginSchema.parse(req.body);
    const result = await loginUser(parsed);
    sendSuccess(res, result, 'Login successful.', 200);
  } catch (error) {
    next(error);
  }
}

export async function getProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      throw new HttpError(401, 'Authentication required.');
    }
    const profile = await getUserProfile(req.user.id);
    sendSuccess(res, profile);
  } catch (error) {
    next(error);
  }
}

export async function updateProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      throw new HttpError(401, 'Authentication required.');
    }
    const parsed = updateProfileSchema.parse(req.body);
    const profile = await updateUserProfile(req.user.id, parsed);
    sendSuccess(res, profile, 'Profile updated successfully.');
  } catch (error) {
    next(error);
  }
}

export async function changePassword(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      throw new HttpError(401, 'Authentication required.');
    }
    const parsed = changePasswordSchema.parse(req.body);
    const result = await changeUserPassword(req.user.id, parsed);
    sendSuccess(res, result, 'Password changed successfully.');
  } catch (error) {
    next(error);
  }
}

export function verifyAdminAccess(req: Request, res: Response): void {
  sendSuccess(res, {
    authorized: true,
    userId: req.user?.id,
    role: req.user?.role,
  }, 'Admin access verified.');
}
