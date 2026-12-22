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
    if (!address || address.userId !== userId) {
      throw new HttpError(404, 'Shipping address not found.');
    }

    const cart = await tx.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: {
            product: true,
            variant: true,
          },
        },
      },
    });

    if (!cart || cart.items.length === 0) {
      throw new HttpError(400, 'Your cart is empty.');
    }

    let subtotalPaise = 0;
    const orderItemsData: Array<{
      productId: string;
      variantId: string | null;
      productName: string;
      variantLabel: string | null;
      unitPricePaise: number;
      quantity: number;
      totalPaise: number;
    }> = [];

    const stockDeductions: Array<{
      productId: string;
      variantId: string | null;
      beforeStock: number;
      afterStock: number;
      quantity: number;
    }> = [];

    for (const item of cart.items) {
      if (!item.product.isActive) {
        throw new HttpError(400, `Product "${item.product.name}" is no longer available.`);
      }

      if (item.variantId) {
        if (!item.variant || !item.variant.isActive) {
          throw new HttpError(400, `Selected variant for "${item.product.name}" is unavailable.`);
        }
        if (item.variant.stock < item.quantity) {
          throw new HttpError(
            400,
            `Insufficient stock for "${item.product.name} (${item.variant.label})". Available: ${item.variant.stock}.`
          );
        }

        const unitPricePaise = item.variant.pricePaise;
        const totalPaise = unitPricePaise * item.quantity;
        subtotalPaise += totalPaise;

        orderItemsData.push({
          productId: item.productId,
          variantId: item.variantId,
          productName: item.product.name,
          variantLabel: item.variant.label,
          unitPricePaise,
          quantity: item.quantity,
          totalPaise,
        });

        stockDeductions.push({
          productId: item.productId,
          variantId: item.variantId,
          beforeStock: item.variant.stock,
          afterStock: item.variant.stock - item.quantity,
          quantity: item.quantity,
        });

        await tx.productVariant.update({
          where: { id: item.variantId },
          data: { stock: { decrement: item.quantity } },
        });
      } else {
        if (item.product.stock < item.quantity) {
          throw new HttpError(
            400,
            `Insufficient stock for "${item.product.name}". Available: ${item.product.stock}.`
          );
        }

        const unitPricePaise = item.product.pricePaise;
        const totalPaise = unitPricePaise * item.quantity;
        subtotalPaise += totalPaise;

        orderItemsData.push({
          productId: item.productId,
          variantId: null,
          productName: item.product.name,
          variantLabel: null,
          unitPricePaise,
          quantity: item.quantity,
          totalPaise,
        });

        stockDeductions.push({
          productId: item.productId,
          variantId: null,
          beforeStock: item.product.stock,
          afterStock: item.product.stock - item.quantity,
          quantity: item.quantity,
        });

        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        });
      }
    }

    const shippingPaise = 0;
    const discountPaise = 0;
    const totalPaise = subtotalPaise - discountPaise + shippingPaise;

    const order = await tx.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        userId,
        addressId: address.id,
        shippingSnapshot: {
          fullName: address.fullName,
          phone: address.phone,
          clinicName: address.clinicName,
          line1: address.line1,
          line2: address.line2,
          city: address.city,
          state: address.state,
          postalCode: address.postalCode,
        },
        subtotalPaise,
        discountPaise,
        shippingPaise,
        totalPaise,
        orderStatus: OrderStatus.PENDING_PAYMENT,
        paymentStatus: PaymentStatus.PENDING,
        paymentMethod: 'RAZORPAY',
        items: { create: orderItemsData },
        statusHistory: {
          create: {
            fromStatus: null,
            toStatus: OrderStatus.PENDING_PAYMENT,
            note: 'Order created from cart',
            changedById: userId,
          },
        },
      },
      include: ORDER_INCLUDE,
    });

    for (const d of stockDeductions) {
      await tx.inventoryAdjustment.create({
        data: {
          productId: d.productId,
          variantId: d.variantId,
          delta: -d.quantity,
          beforeStock: d.beforeStock,
          afterStock: d.afterStock,
          reason: InventoryReason.ORDER_PLACED,
          referenceId: order.id,
          createdById: userId,
        },
      });
    }

    await tx.cartItem.deleteMany({ where: { cartId: cart.id } });

    return order;
  });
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

    if (!CANCELLABLE_STATUSES.has(order.orderStatus)) {
      throw new HttpError(400, `Orders in status ${order.orderStatus} cannot be cancelled.`);
    }

    const shouldRestoreStock = !order.inventoryRestoredAt;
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
        ...(shouldRestoreStock ? { inventoryRestoredAt: new Date() } : {}),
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
