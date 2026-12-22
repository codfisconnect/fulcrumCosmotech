import crypto from 'node:crypto';
import { InventoryReason, OrderStatus, PaymentStatus, Role } from '@prisma/client';
import { prisma } from '../config/database.js';
import { HttpError } from '../middleware/errorHandler.js';

const CANCELLABLE_STATUSES = new Set<OrderStatus>([
  OrderStatus.PENDING_PAYMENT,
  OrderStatus.PLACED,
  OrderStatus.CONFIRMED,
  OrderStatus.PROCESSING,
]);

const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING_PAYMENT: [OrderStatus.PLACED, OrderStatus.CANCELLED],
  PLACED: [OrderStatus.CONFIRMED, OrderStatus.PROCESSING, OrderStatus.CANCELLED],
  CONFIRMED: [OrderStatus.PROCESSING, OrderStatus.SHIPPED, OrderStatus.CANCELLED],
  PROCESSING: [OrderStatus.SHIPPED, OrderStatus.CANCELLED],
  SHIPPED: [OrderStatus.DELIVERED],
  DELIVERED: [],
  CANCELLED: [],
};

const ORDER_INCLUDE = {
  user: { select: { email: true, fullName: true, phone: true, clinicName: true } },
  items: true,
  statusHistory: { orderBy: { createdAt: 'desc' as const } },
  paymentTransactions: {
    orderBy: { createdAt: 'desc' as const },
    select: {
      id: true,
      provider: true,
      razorpayOrderId: true,
      razorpayPaymentId: true,
      amountPaise: true,
      currency: true,
      status: true,
      signatureVerified: true,
      createdAt: true,
    },
  },
} as const;

function generateOrderNumber(): string {
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `FC-${new Date().getFullYear()}-${rand}`;
}

export async function createOrderFromCart(userId: string, addressId: string) {
  return prisma.$transaction(async (tx) => {
    const address = await tx.address.findUnique({ where: { id: addressId } });
    if (!address || address.userId !== userId) throw new HttpError(404, 'Shipping address not found.');
    const cart = await tx.cart.findUnique({
      where: { userId },
      include: { items: { include: { product: true, variant: true } } },
    });
    if (!cart || cart.items.length === 0) throw new HttpError(400, 'Your cart is empty.');

    const doctorVerification = await tx.doctorVerification.findUnique({ where: { userId }, select: { status: true } });
    let subtotalPaise = 0;
    const orderItemsData: Array<{
      productId: string; variantId: string | null; productName: string; variantLabel: string | null;
      unitPricePaise: number; quantity: number; totalPaise: number;
    }> = [];
    const reservations: Array<{ productId: string; variantId: string | null; quantity: number }> = [];

    for (const item of cart.items) {
      if (!item.product.isActive) throw new HttpError(400, 'Product "' + item.product.name + '" is no longer available.');
      if (item.product.audience === 'PROFESSIONAL' && doctorVerification?.status !== 'APPROVED') {
        throw new HttpError(403, 'Professional products are available only to verified medical professionals.');
      }
      let unitPricePaise: number, variantLabel: string | null = null;
      if (item.variantId) {
        if (!item.variant || !item.variant.isActive) throw new HttpError(400, 'Selected variant for "' + item.product.name + '" is unavailable.');
        const reserved = await tx.productVariant.updateMany({
          where: { id: item.variantId, productId: item.productId, isActive: true, stock: { gte: item.quantity } },
          data: { stock: { decrement: item.quantity } },
        });
        if (reserved.count !== 1) throw new HttpError(409, 'Insufficient stock for "' + item.product.name + ' (' + item.variant.label + ')".');
        unitPricePaise = item.variant.pricePaise;
        variantLabel = item.variant.label;
      } else {
        const reserved = await tx.product.updateMany({
          where: { id: item.productId, isActive: true, stock: { gte: item.quantity } },
          data: { stock: { decrement: item.quantity } },
        });
        if (reserved.count !== 1) throw new HttpError(409, 'Insufficient stock for "' + item.product.name + '".');
        unitPricePaise = item.product.pricePaise;
      }
      const totalPaise = unitPricePaise * item.quantity;
      subtotalPaise += totalPaise;
      orderItemsData.push({
        productId: item.productId, variantId: item.variantId, productName: item.product.name,
        variantLabel, unitPricePaise, quantity: item.quantity, totalPaise,
      });
      reservations.push({ productId: item.productId, variantId: item.variantId, quantity: item.quantity });
    }

    const shippingPaise = 0, discountPaise = 0;
    const totalPaise = subtotalPaise - discountPaise + shippingPaise;
    const deliveryPinCode = address.postalCode.replace(/\D/g, '');
    const territory = /^\d{6}$/.test(deliveryPinCode)
      ? await tx.partnerTerritory.findFirst({
          where: { pinCode: deliveryPinCode, isActive: true, partner: { is: { status: 'APPROVED' } } },
          select: { partnerId: true, pinCode: true },
        })
      : null;
    const order = await tx.order.create({
      data: {
        orderNumber: generateOrderNumber(), userId, addressId: address.id,
        shippingSnapshot: {
          fullName: address.fullName, phone: address.phone, clinicName: address.clinicName,
          line1: address.line1, line2: address.line2, city: address.city,
          state: address.state, postalCode: address.postalCode,
        },
        subtotalPaise, discountPaise, shippingPaise, totalPaise,
        ...(territory ? { channelPartnerId: territory.partnerId, partnerPinCode: territory.pinCode } : {}),
        orderStatus: OrderStatus.PENDING_PAYMENT, paymentStatus: PaymentStatus.PENDING,
        paymentMethod: 'RAZORPAY', items: { create: orderItemsData },
        statusHistory: { create: { fromStatus: null, toStatus: OrderStatus.PENDING_PAYMENT, note: 'Order created and inventory reserved pending payment', changedById: userId } },
      },
      include: ORDER_INCLUDE,
    });

    for (const item of reservations) {
      const current = item.variantId
        ? await tx.productVariant.findUniqueOrThrow({ where: { id: item.variantId }, select: { stock: true } })
        : await tx.product.findUniqueOrThrow({ where: { id: item.productId }, select: { stock: true } });
      await tx.inventoryAdjustment.create({
        data: {
          productId: item.productId, variantId: item.variantId, delta: -item.quantity,
          beforeStock: current.stock + item.quantity, afterStock: current.stock,
          reason: InventoryReason.ORDER_PLACED, referenceId: order.id, createdById: userId,
          note: 'Inventory reserved while payment is pending',
        },
      });
    }
    await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
    return order;
  }, { isolationLevel: 'Serializable' });
}
export async function listOrders(userId: string, role: Role) {
  const isManager = role === Role.ADMIN || role === Role.STAFF;
  return prisma.order.findMany({
    where: isManager ? undefined : { userId },
    include: ORDER_INCLUDE,
    orderBy: { createdAt: 'desc' },
  });
}

export async function getOrderById(orderId: string, userId: string, role: Role) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: ORDER_INCLUDE,
  });
  if (!order) {
    throw new HttpError(404, 'Order not found.');
  }
  const isManager = role === Role.ADMIN || role === Role.STAFF;
  if (!isManager && order.userId !== userId) {
    throw new HttpError(403, 'You do not have permission to view this order.');
  }
  return order;
}

export async function cancelOrder(
  orderId: string,
  actorId: string,
  role: Role,
  reason?: string
) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });
    if (!order) {
      throw new HttpError(404, 'Order not found.');
    }

    const isManager = role === Role.ADMIN || role === Role.STAFF;
    if (!isManager && order.userId !== actorId) {
      throw new HttpError(403, 'You do not have permission to cancel this order.');
    }

    if (order.orderStatus === OrderStatus.CANCELLED) {
      return tx.order.findUniqueOrThrow({ where: { id: orderId }, include: ORDER_INCLUDE });
    }

    // Never release reserved inventory for a captured payment until a refund is
    // completed. The refund workflow must be implemented before paid cancellations.
    if (order.paymentStatus === PaymentStatus.PAID || order.paymentStatus === PaymentStatus.PARTIALLY_REFUNDED) {
      throw new HttpError(409, 'This order still has refundable or captured funds. Complete the full refund before cancelling it.');
    }

    if (!CANCELLABLE_STATUSES.has(order.orderStatus)) {
      throw new HttpError(400, `Orders in status ${order.orderStatus} cannot be cancelled.`);
    }

    let shouldRestoreStock = false;
    if (!order.inventoryRestoredAt) {
      const claim = await tx.order.updateMany({
        where: { id: orderId, inventoryRestoredAt: null, orderStatus: { not: OrderStatus.CANCELLED }, paymentStatus: { not: PaymentStatus.PAID } },
        data: { inventoryRestoredAt: new Date() },
      });
      shouldRestoreStock = claim.count === 1;
    }
    if (shouldRestoreStock) {
      for (const item of order.items) {
        if (!item.productId) continue;

        if (item.variantId) {
          const variant = await tx.productVariant.findUnique({
            where: { id: item.variantId },
            select: { id: true, stock: true },
          });
          if (variant) {
            await tx.productVariant.update({
              where: { id: variant.id },
              data: { stock: { increment: item.quantity } },
            });
            await tx.inventoryAdjustment.create({
              data: {
                productId: item.productId,
                variantId: item.variantId,
                delta: item.quantity,
                beforeStock: variant.stock,
                afterStock: variant.stock + item.quantity,
                reason: InventoryReason.ORDER_CANCELLED,
                referenceId: order.id,
                note: reason ?? 'Order cancelled',
                createdById: actorId,
              },
            });
          }
        } else {
          const product = await tx.product.findUnique({
            where: { id: item.productId },
            select: { id: true, stock: true },
          });
          if (product) {
            await tx.product.update({
              where: { id: product.id },
              data: { stock: { increment: item.quantity } },
            });
            await tx.inventoryAdjustment.create({
              data: {
                productId: item.productId,
                variantId: null,
                delta: item.quantity,
                beforeStock: product.stock,
                afterStock: product.stock + item.quantity,
                reason: InventoryReason.ORDER_CANCELLED,
                referenceId: order.id,
                note: reason ?? 'Order cancelled',
                createdById: actorId,
              },
            });
          }
        }
      }
    }

    await tx.order.update({
      where: { id: orderId },
      data: {
        orderStatus: OrderStatus.CANCELLED,
        cancelledAt: new Date(),
        cancelReason: reason?.trim() || 'Cancelled by request',
      },
    });

    await tx.orderStatusHistory.create({
      data: {
        orderId,
        fromStatus: order.orderStatus,
        toStatus: OrderStatus.CANCELLED,
        note: reason?.trim() || 'Order cancelled',
        changedById: actorId,
      },
    });

    return tx.order.findUniqueOrThrow({ where: { id: orderId }, include: ORDER_INCLUDE });
  });
}

export async function updateOrderStatus(
  orderId: string,
  newStatus: OrderStatus,
  actorId: string,
  note?: string
) {
  if (newStatus === OrderStatus.CANCELLED) {
    return cancelOrder(orderId, actorId, Role.ADMIN, note);
  }

  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id: orderId } });
    if (!order) {
      throw new HttpError(404, 'Order not found.');
    }

    if (order.orderStatus === newStatus) {
      return tx.order.findUniqueOrThrow({ where: { id: orderId }, include: ORDER_INCLUDE });
    }

    const allowed = ALLOWED_TRANSITIONS[order.orderStatus];
    if (!allowed.includes(newStatus)) {
      throw new HttpError(400, `Cannot transition order from ${order.orderStatus} to ${newStatus}.`);
    }

    await tx.order.update({
      where: { id: orderId },
      data: { orderStatus: newStatus },
    });

    await tx.orderStatusHistory.create({
      data: {
        orderId,
        fromStatus: order.orderStatus,
        toStatus: newStatus,
        note: note?.trim() || null,
        changedById: actorId,
      },
    });

    return tx.order.findUniqueOrThrow({ where: { id: orderId }, include: ORDER_INCLUDE });
  });
}
