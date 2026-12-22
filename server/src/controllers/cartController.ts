import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { getCart, addCartItem, updateCartItem, removeCartItem, clearCart } from '../services/cartService.js';
import { sendSuccess } from '../utils/response.js';
import { HttpError } from '../middleware/errorHandler.js';

const addItemSchema = z.object({
  productId: z.string().uuid(),
  variantId: z.string().uuid().nullable().optional(),
  quantity: z.number().int().min(1).max(50),
});

const updateItemSchema = z.object({
  quantity: z.number().int().min(1).max(50),
});

export async function view(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new HttpError(401, 'Authentication required.');
    sendSuccess(res, await getCart(req.user.id));
  } catch (err) {
    next(err);
  }
}

export async function addItem(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new HttpError(401, 'Authentication required.');
    const parsed = addItemSchema.parse(req.body);
    sendSuccess(res, await addCartItem(req.user.id, parsed), 'Item added to cart.', 201);
  } catch (err) {
    next(err);
  }
}

export async function updateItem(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new HttpError(401, 'Authentication required.');
    const parsed = updateItemSchema.parse(req.body);
    sendSuccess(res, await updateCartItem(req.user.id, req.params.itemId, parsed.quantity), 'Cart updated.');
  } catch (err) {
    next(err);
  }
}

export async function removeItem(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new HttpError(401, 'Authentication required.');
    sendSuccess(res, await removeCartItem(req.user.id, req.params.itemId), 'Item removed.');
  } catch (err) {
    next(err);
  }
}

export async function empty(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new HttpError(401, 'Authentication required.');
    sendSuccess(res, await clearCart(req.user.id), 'Cart cleared.');
  } catch (err) {
    next(err);
  }
}
