import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { getWishlist, addWishlistItem, removeWishlistItem } from '../services/wishlistService.js';
import { sendSuccess } from '../utils/response.js';
import { HttpError } from '../middleware/errorHandler.js';

const addSchema = z.object({ productId: z.string().uuid() });

export async function list(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new HttpError(401, 'Authentication required.');
    sendSuccess(res, await getWishlist(req.user.id));
  } catch (err) {
    next(err);
  }
}

export async function add(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new HttpError(401, 'Authentication required.');
    const { productId } = addSchema.parse(req.body);
    sendSuccess(res, await addWishlistItem(req.user.id, productId), 'Added to wishlist.', 201);
  } catch (err) {
    next(err);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new HttpError(401, 'Authentication required.');
    sendSuccess(res, await removeWishlistItem(req.user.id, req.params.productId), 'Removed from wishlist.');
  } catch (err) {
    next(err);
  }
}
