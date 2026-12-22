import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { OrderStatus } from '@prisma/client';
import {
  createOrderFromCart,
  listOrders,
  getOrderById,
  cancelOrder,
  updateOrderStatus,
} from '../services/orderService.js';
import { sendSuccess } from '../utils/response.js';
import { HttpError } from '../middleware/errorHandler.js';

const createOrderSchema = z.object({
  addressId: z.string().uuid('Valid addressId is required.'),
});

const cancelSchema = z.object({
  reason: z.string().trim().max(300).optional(),
});

const statusSchema = z.object({
  status: z.nativeEnum(OrderStatus),
  note: z.string().trim().max(300).optional(),
});

export async function create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new HttpError(401, 'Authentication required.');
    const { addressId } = createOrderSchema.parse(req.body);
    sendSuccess(res, await createOrderFromCart(req.user.id, addressId), 'Order created.', 201);
  } catch (err) {
    next(err);
  }
}

export async function list(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new HttpError(401, 'Authentication required.');
    sendSuccess(res, await listOrders(req.user.id, req.user.role));
  } catch (err) {
    next(err);
  }
}

export async function getOne(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new HttpError(401, 'Authentication required.');
    sendSuccess(res, await getOrderById(req.params.id, req.user.id, req.user.role));
  } catch (err) {
    next(err);
  }
}

export async function cancel(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new HttpError(401, 'Authentication required.');
    const { reason } = cancelSchema.parse(req.body ?? {});
    sendSuccess(res, await cancelOrder(req.params.id, req.user.id, req.user.role, reason), 'Order cancelled.');
  } catch (err) {
    next(err);
  }
}

export async function setStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new HttpError(401, 'Authentication required.');
    const { status, note } = statusSchema.parse(req.body);
    sendSuccess(res, await updateOrderStatus(req.params.id, status, req.user.id, note), 'Order status updated.');
  } catch (err) {
    next(err);
  }
}
