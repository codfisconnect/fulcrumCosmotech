import crypto from 'node:crypto';
import Razorpay from 'razorpay';
import { OrderStatus, PaymentStatus, Role } from '@prisma/client';
import { prisma } from '../config/database.js';
import { env } from '../config/env.js';
import { HttpError } from '../middleware/errorHandler.js';

function isRazorpayConfigured(): boolean {
  return Boolean(env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET);
}

function getRazorpayClient(): Razorpay {
  return new Razorpay({
    key_id: env.RAZORPAY_KEY_ID,
    key_secret: env.RAZORPAY_KEY_SECRET,
  });
}

function timingSafeHexEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function createRazorpayOrder(orderId: string, userId: string, role: Role) {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) {
    throw new HttpError(404, 'Order not found.');
  }
  const isManager = role === Role.ADMIN || role === Role.STAFF;
  if (!isManager && order.userId !== userId) {
    throw new HttpError(403, 'You do not have permission to pay for this order.');
  }
  if (order.paymentStatus === PaymentStatus.PAID) {
    throw new HttpError(409, 'This order has already been paid.');
  }
  if (order.orderStatus === OrderStatus.CANCELLED) {
    throw new HttpError(400, 'Cannot create a payment for a cancelled order.');
  }

  let razorpayOrderId = order.razorpayOrderId;
  let keyId = env.RAZORPAY_KEY_ID;
  let isMock = false;

  if (!razorpayOrderId) {
    if (!isRazorpayConfigured()) {
      if (env.isProduction) {
        throw new HttpError(500, 'Payment gateway is not configured on the server.');
      }
      razorpayOrderId = `order_mock_${order.id.slice(0, 12)}`;
      keyId = 'rzp_test_mock';
      isMock = true;
    } else {
      const client = getRazorpayClient();
      const created = await client.orders.create({
        amount: order.totalPaise,
        currency: 'INR',
        receipt: order.orderNumber,
        notes: { orderId: order.id },
      });
      razorpayOrderId = created.id;
    }

    await prisma.order.update({
      where: { id: order.id },
      data: { razorpayOrderId },
    });
  } else if (!isRazorpayConfigured()) {
    keyId = 'rzp_test_mock';
    isMock = true;
  }

  return {
    orderId: order.id,
    orderNumber: order.orderNumber,
    razorpayOrderId,
    amountPaise: order.totalPaise,
    currency: 'INR',
    keyId,
    isMock,
  };
}

export async function verifyPaymentSignature(input: {
  orderId: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
  userId: string;
  role: Role;
}) {
  const order = await prisma.order.findUnique({ where: { id: input.orderId } });
  if (!order) {
    throw new HttpError(404, 'Order not found.');
  }
  const isManager = input.role === Role.ADMIN || input.role === Role.STAFF;
  if (!isManager && order.userId !== input.userId) {
    throw new HttpError(403, 'You do not have permission to verify this payment.');
  }
  if (order.razorpayOrderId !== input.razorpayOrderId) {
    throw new HttpError(400, 'Razorpay order ID mismatch.');
  }

  if (order.paymentStatus === PaymentStatus.PAID && order.razorpayPaymentId === input.razorpayPaymentId) {
    return { verified: true, alreadyProcessed: true, orderId: order.id };
  }

  const secret = env.RAZORPAY_KEY_SECRET;
  if (!secret) {
    throw new HttpError(500, 'Razorpay verification secret is not configured.');
  }

  const expected = crypto
    .createHmac('sha256', secret)
    .update(`${input.razorpayOrderId}|${input.razorpayPaymentId}`)
    .digest('hex');

  if (!timingSafeHexEqual(expected, input.razorpaySignature)) {
    await prisma.paymentTransaction.create({
      data: {
        orderId: order.id,
        razorpayOrderId: input.razorpayOrderId,
        amountPaise: order.totalPaise,
        currency: 'INR',
        status: PaymentStatus.FAILED,
        signatureVerified: false,
        errorMessage: 'Invalid payment signature',
      },
    });
    throw new HttpError(400, 'Invalid Razorpay payment signature.');
  }

  await prisma.$transaction(async (tx) => {
    const existingTx = await tx.paymentTransaction.findUnique({
      where: { razorpayPaymentId: input.razorpayPaymentId },
    });
    if (!existingTx) {
      await tx.paymentTransaction.create({
        data: {
          orderId: order.id,
          razorpayOrderId: input.razorpayOrderId,
          razorpayPaymentId: input.razorpayPaymentId,
          amountPaise: order.totalPaise,
          currency: 'INR',
          status: PaymentStatus.PAID,
          signatureVerified: true,
        },
      });
    }

    if (order.paymentStatus !== PaymentStatus.PAID) {
      await tx.order.update({
        where: { id: order.id },
        data: {
          paymentStatus: PaymentStatus.PAID,
          orderStatus:
            order.orderStatus === OrderStatus.PENDING_PAYMENT ? OrderStatus.PLACED : order.orderStatus,
          razorpayPaymentId: input.razorpayPaymentId,
        },
      });

      await tx.orderStatusHistory.create({
        data: {
          orderId: order.id,
          fromStatus: order.orderStatus,
          toStatus: OrderStatus.PLACED,
          note: 'Payment signature verified',
          changedById: input.userId,
        },
      });
    }
  });

  return { verified: true, alreadyProcessed: false, orderId: order.id };
}

export async function processRazorpayWebhook(
  rawBody: string,
  signature: string | undefined,
  eventId: string | undefined,
  payload: Record<string, any>
) {
  const webhookSecret = env.RAZORPAY_WEBHOOK_SECRET;
  if (!webhookSecret) {
    throw new HttpError(500, 'Razorpay webhook secret is not configured.');
  }
  if (!signature) {
    throw new HttpError(400, 'Missing x-razorpay-signature header.');
  }

  const expected = crypto.createHmac('sha256', webhookSecret).update(rawBody).digest('hex');
  if (!timingSafeHexEqual(expected, signature)) {
    throw new HttpError(400, 'Invalid Razorpay webhook signature.');
  }

  const resolvedEventId =
    eventId || `${payload.event || 'unknown'}_${payload.payload?.payment?.entity?.id || Date.now()}`;

  const existing = await prisma.webhookEvent.findUnique({ where: { eventId: resolvedEventId } });
  if (existing) {
    return { duplicate: true, eventId: resolvedEventId };
  }

  const eventType = String(payload.event || 'unknown');
  await prisma.webhookEvent.create({
    data: {
      provider: 'RAZORPAY',
      eventId: resolvedEventId,
      eventType,
      payload,
      processedAt: new Date(),
    },
  });

  const paymentEntity = payload.payload?.payment?.entity;
  const rzpOrderId: string | undefined = paymentEntity?.order_id;
  const rzpPaymentId: string | undefined = paymentEntity?.id;

  if (rzpOrderId) {
    const order = await prisma.order.findUnique({ where: { razorpayOrderId: rzpOrderId } });
    if (order) {
      if (eventType === 'payment.captured' && rzpPaymentId && order.paymentStatus !== PaymentStatus.PAID) {
        await prisma.$transaction(async (tx) => {
          const dupTx = await tx.paymentTransaction.findUnique({
            where: { razorpayPaymentId: rzpPaymentId },
          });
          if (!dupTx) {
            await tx.paymentTransaction.create({
              data: {
                orderId: order.id,
                razorpayOrderId: rzpOrderId,
                razorpayPaymentId: rzpPaymentId,
                amountPaise: paymentEntity.amount ?? order.totalPaise,
                currency: paymentEntity.currency ?? 'INR',
                status: PaymentStatus.PAID,
                signatureVerified: true,
                rawEventPayload: payload,
              },
            });
          }
          await tx.order.update({
            where: { id: order.id },
            data: {
              paymentStatus: PaymentStatus.PAID,
              orderStatus:
                order.orderStatus === OrderStatus.PENDING_PAYMENT
                  ? OrderStatus.PLACED
                  : order.orderStatus,
              razorpayPaymentId: rzpPaymentId,
            },
          });
        });
      } else if (eventType === 'payment.failed' && order.paymentStatus === PaymentStatus.PENDING) {
        await prisma.order.update({
          where: { id: order.id },
          data: { paymentStatus: PaymentStatus.FAILED },
        });
      }
    }
  }

  return { duplicate: false, eventId: resolvedEventId, eventType };
}
