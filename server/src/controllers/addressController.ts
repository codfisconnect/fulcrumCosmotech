import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { listAddresses, createAddress, updateAddress, deleteAddress } from '../services/addressService.js';
import { sendSuccess } from '../utils/response.js';
import { HttpError } from '../middleware/errorHandler.js';

const addressSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(7).max(20),
  clinicName: z.string().trim().max(150).nullable().optional(),
  line1: z.string().trim().min(3).max(255),
  line2: z.string().trim().max(255).nullable().optional(),
  city: z.string().trim().min(2).max(100),
  state: z.string().trim().min(2).max(100),
  postalCode: z.string().trim().min(4).max(12),
  isDefault: z.boolean().optional(),
});

const updateAddressSchema = addressSchema.partial().refine(
  (d) => Object.keys(d).length > 0,
  { message: 'At least one field is required.' }
);

export async function list(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new HttpError(401, 'Authentication required.');
    sendSuccess(res, await listAddresses(req.user.id));
  } catch (err) {
    next(err);
  }
}

export async function create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new HttpError(401, 'Authentication required.');
    const parsed = addressSchema.parse(req.body);
    sendSuccess(res, await createAddress(req.user.id, parsed), 'Address created.', 201);
  } catch (err) {
    next(err);
  }
}

export async function update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new HttpError(401, 'Authentication required.');
    const parsed = updateAddressSchema.parse(req.body);
    sendSuccess(res, await updateAddress(req.user.id, req.params.id, parsed), 'Address updated.');
  } catch (err) {
    next(err);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new HttpError(401, 'Authentication required.');
    sendSuccess(res, await deleteAddress(req.user.id, req.params.id), 'Address deleted.');
  } catch (err) {
    next(err);
  }
}
