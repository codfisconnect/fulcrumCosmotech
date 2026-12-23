import crypto from 'node:crypto';
import Razorpay from 'razorpay';
import { OrderStatus, PaymentStatus, RefundStatus, Role } from '@prisma/client';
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

  // Inventory was atomically reserved when the order was created; do not deduct it again.

  if (existing) {
    await tx.paymentTransaction.update({ where: { id: existing.id }, data: { status: PaymentStatus.PAID, signatureVerified: true, amountPaise: payment.amount, currency: payment.currency, rawEventPayload: rawEventPayload ?? existing.rawEventPayload } });
  } else {
    await tx.paymentTransaction.create({ data: { orderId: order.id, razorpayOrderId: payment.order_id, razorpayPaymentId: payment.id, amountPaise: payment.amount, currency: payment.currency, status: PaymentStatus.PAID, signatureVerified: true, rawEventPayload } });
  }
  const nextStatus = order.orderStatus === OrderStatus.PENDING_PAYMENT ? OrderStatus.PLACED : order.orderStatus;
  await tx.order.update({ where: { id: order.id }, data: { paymentStatus: PaymentStatus.PAID, orderStatus: nextStatus, razorpayPaymentId: payment.id } });
  if (order.channelPartnerId && order.partnerPinCode) {
    const partner = await tx.channelPartner.findUnique({
      where: { id: order.channelPartnerId },
      select: { id: true, status: true, commissionRateBps: true },
    });
    if (partner?.status === 'APPROVED' && partner.commissionRateBps > 0) {
      const amountPaise = Math.floor((order.totalPaise * partner.commissionRateBps) / 10000);
      if (amountPaise > 0) {
        await tx.partnerCommission.upsert({
          where: { orderId: order.id },
          create: {
            partnerId: partner.id,
            orderId: order.id,
            pinCode: order.partnerPinCode,
            rateBps: partner.commissionRateBps,
            amountPaise,
            status: 'PENDING',
          },
          update: {},
        });
      }
    }
  }
  if (nextStatus !== order.orderStatus) await tx.orderStatusHistory.create({ data: { orderId: order.id, fromStatus: order.orderStatus, toStatus: nextStatus, note: 'Razorpay payment captured and verified', changedById: actorId ?? null } });
  return { alreadyProcessed: false };
}

async function recordProcessedRefund(tx: any, refundRecord: any) {
  const claim = await tx.refund.updateMany({
    where: { id: refundRecord.id, status: { not: RefundStatus.PROCESSED } },
    data: { status: RefundStatus.PROCESSED, processedAt: new Date() },
  });
  if (claim.count !== 1) return;
  const current = await tx.refund.findUnique({ where: { id: refundRecord.id } });
  if (!current) throw new HttpError(404, 'Refund record not found.');
  const order = await tx.order.findUnique({ where: { id: current.orderId } });
  if (!order) throw new HttpError(404, 'Refund order not found.');

  const refundedPaise = Math.min(order.totalPaise, order.refundedPaise + current.amountPaise);
  const fullyRefunded = refundedPaise >= order.totalPaise;
  await tx.order.update({
    where: { id: order.id },
    data: {
      refundedPaise,
      paymentStatus: fullyRefunded ? PaymentStatus.REFUNDED : PaymentStatus.PARTIALLY_REFUNDED,
    },
  });
  if (current.paymentTransactionId) {
    await tx.paymentTransaction.update({
      where: { id: current.paymentTransactionId },
      data: { status: fullyRefunded ? PaymentStatus.REFUNDED : PaymentStatus.PARTIALLY_REFUNDED },
    });
  }

  const commission = await tx.partnerCommission.findUnique({ where: { orderId: order.id } });
  if (commission && commission.status !== 'PAID') {
    const remainingValuePaise = Math.max(0, order.totalPaise - refundedPaise);
    const adjustedCommissionPaise = Math.floor((remainingValuePaise * commission.rateBps) / 10000);
    await tx.partnerCommission.update({
      where: { id: commission.id },
      data: {
        amountPaise: adjustedCommissionPaise,
        ...(fullyRefunded || adjustedCommissionPaise === 0 ? { status: 'REVERSED' } : {}),
      },
    });
  }
}

export async function createRazorpayRefund(input: {
  orderId: string;
  amountPaise?: number;
  reason: string;
  actorId: string;
}) {
  if (!isRazorpayConfigured()) {
    throw new HttpError(503, 'Razorpay is not configured. Refunds cannot be submitted until gateway credentials are configured.');
  }

  const reservation = await prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: input.orderId },
      include: {
        paymentTransactions: {
          where: { status: { in: [PaymentStatus.PAID, PaymentStatus.PARTIALLY_REFUNDED] } },
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
    });
    if (!order) throw new HttpError(404, 'Order not found.');
    if (order.paymentStatus !== PaymentStatus.PAID && order.paymentStatus !== PaymentStatus.PARTIALLY_REFUNDED) {
      throw new HttpError(409, 'Only successfully paid orders can be refunded.');
    }

    const paymentId = order.razorpayPaymentId || order.paymentTransactions[0]?.razorpayPaymentId;
    if (!paymentId) throw new HttpError(409, 'No captured Razorpay payment is linked to this order.');

    const paidCommission = await tx.partnerCommission.findUnique({
      where: { orderId: order.id },
      select: { id: true, status: true, amountPaise: true },
    });
    if (paidCommission?.status === 'PAID') {
      throw new HttpError(
        409,
        'This order has a partner commission that has already been paid. Record recovery of that payout with the partner before processing a customer refund.'
      );
    }

    const pendingRefunds = await tx.refund.aggregate({
      where: { orderId: order.id, status: RefundStatus.PENDING },
      _sum: { amountPaise: true },
    });
    const reservedPaise = Number(pendingRefunds._sum.amountPaise || 0);
    const remainingPaise = Math.max(0, order.totalPaise - order.refundedPaise - reservedPaise);
    const amountPaise = input.amountPaise ?? remainingPaise;
    if (!Number.isInteger(amountPaise) || amountPaise <= 0 || amountPaise > remainingPaise) {
      throw new HttpError(400, 'Refund amount must be a positive whole-paise amount no greater than the remaining refundable amount.');
    }

    const refund = await tx.refund.create({
      data: {
        orderId: order.id,
        paymentTransactionId: order.paymentTransactions[0]?.id ?? null,
        amountPaise,
        reason: input.reason.trim(),
        createdById: input.actorId,
        status: RefundStatus.PENDING,
      },
    });
    return { orderNumber: order.orderNumber, paymentId, refund };
  }, { isolationLevel: 'Serializable' });

  try {
    const providerRefund = await getRazorpayClient().payments.refund(reservation.paymentId, {
      amount: reservation.refund.amountPaise,
      notes: {
        fulcrumRefundId: reservation.refund.id,
        orderNumber: reservation.orderNumber,
        reason: input.reason.trim().slice(0, 200),
      },
    });
    const savedRefund = await prisma.refund.update({
      where: { id: reservation.refund.id },
      data: { razorpayRefundId: providerRefund.id },
    });
    if (providerRefund.status === 'processed') {
      await prisma.$transaction((tx) => recordProcessedRefund(tx, savedRefund), { isolationLevel: 'Serializable' });
    }
    return await prisma.refund.findUniqueOrThrow({ where: { id: reservation.refund.id } });
  } catch (error) {
    await prisma.refund.updateMany({
      where: { id: reservation.refund.id, status: { not: RefundStatus.PROCESSED } },
      data: { status: RefundStatus.FAILED },
    });
    throw error;
  }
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
      } else if (eventType === 'refund.processed' && payload.payload?.refund?.entity?.id) {
        const refundEntity = payload.payload.refund.entity;
        const localRefundId = refundEntity.notes?.fulcrumRefundId;
        const refundRecord = localRefundId
          ? await tx.refund.findUnique({ where: { id: localRefundId } })
          : await tx.refund.findUnique({ where: { razorpayRefundId: refundEntity.id } });
        if (refundRecord) await recordProcessedRefund(tx, refundRecord);
      } else if (eventType === 'refund.failed' && payload.payload?.refund?.entity?.id) {
        const refundEntity = payload.payload.refund.entity;
        const localRefundId = refundEntity.notes?.fulcrumRefundId;
        await tx.refund.updateMany({
          where: {
            status: { not: RefundStatus.PROCESSED },
            OR: [
              { razorpayRefundId: refundEntity.id },
              ...(localRefundId ? [{ id: localRefundId }] : []),
            ],
          },
          data: { status: RefundStatus.FAILED },
        });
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