import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import {
  createRazorpayOrder,
  verifyPaymentSignature,
  processRazorpayWebhook,
  createRazorpayRefund,
} from '../services/paymentService.js';
import { sendSuccess } from '../utils/response.js';
import { HttpError } from '../middleware/errorHandler.js';
import { Role } from '@prisma/client';

const createPaymentSchema = z.object({
  orderId: z.string().uuid(),
});

const verifySchema = z.object({
  orderId: z.string().uuid(),
  razorpayOrderId: z.string().min(1),
  razorpayPaymentId: z.string().min(1),
  razorpaySignature: z.string().min(1),
});

export async function createOrder(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new HttpError(401, 'Authentication required.');
    const { orderId } = createPaymentSchema.parse(req.body);
    sendSuccess(res, await createRazorpayOrder(orderId, req.user.id, req.user.role), 'Payment order created.', 201);
  } catch (err) {
    next(err);
  }
}

export async function verify(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new HttpError(401, 'Authentication required.');
    const parsed = verifySchema.parse(req.body);
    sendSuccess(
      res,
      await verifyPaymentSignature({ ...parsed, userId: req.user.id, role: req.user.role }),
      'Payment verified.'
    );
  } catch (err) {
    next(err);
  }
}

export async function refund(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new HttpError(401, 'Authentication required.');
    if (req.user.role !== Role.ADMIN) throw new HttpError(403, 'Only administrators can issue refunds.');
    const input = z.object({
      orderId: z.string().uuid(),
      amountPaise: z.number().int().positive().optional(),
      reason: z.string().trim().min(3).max(500),
    }).parse(req.body);
    sendSuccess(res, await createRazorpayRefund({ ...input, actorId: req.user.id }), 'Refund request submitted to Razorpay.', 201);
  } catch (err) {
    next(err);
  }
}

export async function webhook(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const rawBody = req.rawBody ?? JSON.stringify(req.body ?? {});
    const signature = req.header('x-razorpay-signature');
    const eventId = req.header('x-razorpay-event-id');
    const result = await processRazorpayWebhook(rawBody, signature, eventId, req.body ?? {});
    sendSuccess(res, result, 'Webhook processed.');
  } catch (err) {
    next(err);
  }
}
