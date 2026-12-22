import crypto from 'node:crypto';
import Razorpay from 'razorpay';
import { InventoryReason, OrderStatus, PaymentStatus, Role } from '@prisma/client';
import { prisma } from '../config/database.js';
import { env } from '../config/env.js';
import { HttpError } from '../middleware/errorHandler.js';

function isRazorpayConfigured(): boolean { return Boolean(env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET); }
function getRazorpayClient(): Razorpay { return new Razorpay({ key_id: env.RAZORPAY_KEY_ID, key_secret: env.RAZORPAY_KEY_SECRET }); }
function timingSafeHexEqual(a: string, b: string): boolean {
  if (!/^[a-f0-9]+$/i.test(a) || !/^[a-f0-9]+$/i.test(b)) return false;
  const x = Buffer.from(a, 'hex'), y = Buffer.from(b, 'hex');
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}
function assertPaymentMatchesOrder(payment: any, order: { totalPaise: number }, orderId: string): void {
  if (payment.order_id !== orderId) throw new HttpError(400, 'Payment belongs to a different Razorpay order.');
  if (payment.amount !== order.totalPaise) throw new HttpError(400, 'Payment amount does not match the order total.');
  if (String(payment.currency).toUpperCase() !== 'INR') throw new HttpError(400, 'Payment currency does not match INR.');
  if (payment.status !== 'captured') throw new HttpError(409, 'Payment has not been captured yet.');
}

async function recordCapturedPayment(tx: any, order: any, payment: any, actorId?: string, rawEventPayload?: Record<string, any>) {
  const existing = await tx.paymentTransaction.findUnique({ where: { razorpayPaymentId: payment.id } });
  if (existing && existing.orderId !== order.id) throw new HttpError(409, 'This Razorpay payment is already linked to another order.');
  if (order.orderStatus === OrderStatus.CANCELLED) throw new HttpError(409, 'A cancelled order cannot be marked as paid.');
  if (order.paymentStatus === PaymentStatus.PAID) {
    if (order.razorpayPaymentId === payment.id) return { alreadyProcessed: true };
    throw new HttpError(409, 'This order has already been paid with a different payment.');
  }

  for (const item of order.items) {
    if (!item.productId) throw new HttpError(409, 'An order item no longer references an available product.');
    if (item.variantId) {
      const changed = await tx.productVariant.updateMany({ where: { id: item.variantId, productId: item.productId, stock: { gte: item.quantity } }, data: { stock: { decrement: item.quantity } } });
      if (changed.count !== 1) throw new HttpError(409, 'Insufficient stock to fulfil this paid order.');
      const after = await tx.productVariant.findUniqueOrThrow({ where: { id: item.variantId }, select: { stock: true } });
      await tx.inventoryAdjustment.create({ data: { productId: item.productId, variantId: item.variantId, delta: -item.quantity, beforeStock: after.stock + item.quantity, afterStock: after.stock, reason: InventoryReason.ORDER_PLACED, referenceId: order.id, createdById: actorId ?? order.userId } });
    } else {
      const changed = await tx.product.updateMany({ where: { id: item.productId, stock: { gte: item.quantity } }, data: { stock: { decrement: item.quantity } } });
      if (changed.count !== 1) throw new HttpError(409, 'Insufficient stock to fulfil this paid order.');
      const after = await tx.product.findUniqueOrThrow({ where: { id: item.productId }, select: { stock: true } });
      await tx.inventoryAdjustment.create({ data: { productId: item.productId, variantId: null, delta: -item.quantity, beforeStock: after.stock + item.quantity, afterStock: after.stock, reason: InventoryReason.ORDER_PLACED, referenceId: order.id, createdById: actorId ?? order.userId } });
    }
  }

  if (existing) {
    await tx.paymentTransaction.update({ where: { id: existing.id }, data: { status: PaymentStatus.PAID, signatureVerified: true, amountPaise: payment.amount, currency: payment.currency, rawEventPayload: rawEventPayload ?? existing.rawEventPayload } });
  } else {
    await tx.paymentTransaction.create({ data: { orderId: order.id, razorpayOrderId: payment.order_id, razorpayPaymentId: payment.id, amountPaise: payment.amount, currency: payment.currency, status: PaymentStatus.PAID, signatureVerified: true, rawEventPayload } });
  }
  const nextStatus = order.orderStatus === OrderStatus.PENDING_PAYMENT ? OrderStatus.PLACED : order.orderStatus;
  await tx.order.update({ where: { id: order.id }, data: { paymentStatus: PaymentStatus.PAID, orderStatus: nextStatus, razorpayPaymentId: payment.id } });
  if (nextStatus !== order.orderStatus) await tx.orderStatusHistory.create({ data: { orderId: order.id, fromStatus: order.orderStatus, toStatus: nextStatus, note: 'Razorpay payment captured and verified', changedById: actorId ?? null } });
  return { alreadyProcessed: false };
}

export async function createRazorpayOrder(orderId: string, userId: string, role: Role) {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) throw new HttpError(404, 'Order not found.');
  const manager = role === Role.ADMIN || role === Role.STAFF;
  if (!manager && order.userId !== userId) throw new HttpError(403, 'You do not have permission to pay for this order.');
  if (order.paymentStatus === PaymentStatus.PAID) throw new HttpError(409, 'This order has already been paid.');
  if (order.orderStatus === OrderStatus.CANCELLED) throw new HttpError(400, 'Cannot create a payment for a cancelled order.');
  let razorpayOrderId = order.razorpayOrderId, keyId = env.RAZORPAY_KEY_ID, isMock = false;
  if (!razorpayOrderId) {
    if (!isRazorpayConfigured()) {
      if (env.isProduction) throw new HttpError(500, 'Payment gateway is not configured on the server.');
      razorpayOrderId = 'order_mock_' + order.id.slice(0, 12); keyId = 'rzp_test_mock'; isMock = true;
    } else {
      const created = await getRazorpayClient().orders.create({ amount: order.totalPaise, currency: 'INR', receipt: order.orderNumber, notes: { orderId: order.id } });
      razorpayOrderId = created.id;
    }
    await prisma.order.update({ where: { id: order.id }, data: { razorpayOrderId } });
  } else if (!isRazorpayConfigured()) { keyId = 'rzp_test_mock'; isMock = true; }
  return { orderId: order.id, orderNumber: order.orderNumber, razorpayOrderId, amountPaise: order.totalPaise, currency: 'INR', keyId, isMock };
}

export async function verifyPaymentSignature(input: { orderId: string; razorpayOrderId: string; razorpayPaymentId: string; razorpaySignature: string; userId: string; role: Role; }) {
  const order = await prisma.order.findUnique({ where: { id: input.orderId }, include: { items: true } });
  if (!order) throw new HttpError(404, 'Order not found.');
  const manager = input.role === Role.ADMIN || input.role === Role.STAFF;
  if (!manager && order.userId !== input.userId) throw new HttpError(403, 'You do not have permission to verify this payment.');
  if (order.razorpayOrderId !== input.razorpayOrderId) throw new HttpError(400, 'Razorpay order ID mismatch.');
  if (order.paymentStatus === PaymentStatus.PAID && order.razorpayPaymentId === input.razorpayPaymentId) return { verified: true, alreadyProcessed: true, orderId: order.id };
  if (!env.RAZORPAY_KEY_SECRET) throw new HttpError(500, 'Razorpay verification secret is not configured.');
  const expected = crypto.createHmac('sha256', env.RAZORPAY_KEY_SECRET).update(input.razorpayOrderId + '|' + input.razorpayPaymentId).digest('hex');
  if (!timingSafeHexEqual(expected, input.razorpaySignature)) throw new HttpError(400, 'Invalid Razorpay payment signature.');
  const payment = await getRazorpayClient().payments.fetch(input.razorpayPaymentId);
  assertPaymentMatchesOrder(payment, order, input.razorpayOrderId);
  const result = await prisma.$transaction(async (tx) => {
    const fresh = await tx.order.findUnique({ where: { id: order.id }, include: { items: true } });
    if (!fresh) throw new HttpError(404, 'Order not found.');
    return recordCapturedPayment(tx, fresh, payment, input.userId);
  }, { isolationLevel: 'Serializable' });
  return { verified: true, alreadyProcessed: result.alreadyProcessed, orderId: order.id };
}

export async function processRazorpayWebhook(rawBody: string, signature: string | undefined, eventId: string | undefined, payload: Record<string, any>) {
  const secret = env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) throw new HttpError(500, 'Razorpay webhook secret is not configured.');
  if (!signature) throw new HttpError(400, 'Missing x-razorpay-signature header.');
  const expected = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
  if (!timingSafeHexEqual(expected, signature)) throw new HttpError(400, 'Invalid Razorpay webhook signature.');
  const resolvedId = eventId || String(payload.event || 'unknown') + '_' + (payload.payload?.payment?.entity?.id || crypto.createHash('sha256').update(rawBody).digest('hex'));
  const eventType = String(payload.event || 'unknown'), payment = payload.payload?.payment?.entity;
  try {
    await prisma.$transaction(async (tx) => {
      const existing = await tx.webhookEvent.findUnique({ where: { eventId: resolvedId } });
      if (existing?.processedAt) return;
      if (!existing) await tx.webhookEvent.create({ data: { provider: 'RAZORPAY', eventId: resolvedId, eventType, payload } });
      if (eventType === 'payment.captured' && payment?.order_id && payment?.id) {
        const order = await tx.order.findUnique({ where: { razorpayOrderId: payment.order_id }, include: { items: true } });
        if (order) { assertPaymentMatchesOrder(payment, order, payment.order_id); await recordCapturedPayment(tx, order, payment, undefined, payload); }
      } else if (eventType === 'payment.failed' && payment?.order_id) {
        const order = await tx.order.findUnique({ where: { razorpayOrderId: payment.order_id } });
        if (order && order.paymentStatus === PaymentStatus.PENDING && order.orderStatus !== OrderStatus.CANCELLED) await tx.order.update({ where: { id: order.id }, data: { paymentStatus: PaymentStatus.FAILED } });
      }
      await tx.webhookEvent.update({ where: { eventId: resolvedId }, data: { processedAt: new Date(), error: null } });
    }, { isolationLevel: 'Serializable' });
    return { duplicate: false, eventId: resolvedId, eventType };
  } catch (error: any) {
    if (error?.code === 'P2002') {
      const existing = await prisma.webhookEvent.findUnique({ where: { eventId: resolvedId } });
      if (existing?.processedAt) return { duplicate: true, eventId: resolvedId };
    }
    await prisma.webhookEvent.updateMany({ where: { eventId: resolvedId, processedAt: null }, data: { error: error instanceof Error ? error.message : 'Webhook processing failed' } });
    throw error;
  }
}