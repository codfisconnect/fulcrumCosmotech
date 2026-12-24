import { prisma } from '../config/database.js';
import { ProductAudience } from '@prisma/client';
import { HttpError } from '../middleware/errorHandler.js';

async function getOrCreateCart(userId: string) {
  let cart = await prisma.cart.findUnique({ where: { userId } });
  if (!cart) {
    cart = await prisma.cart.create({ data: { userId } });
  }
  return cart;
}

export async function getCart(userId: string) {
  const cart = await prisma.cart.findUnique({
    where: { userId },
    include: {
      items: {
        orderBy: { createdAt: 'asc' },
        include: {
          product: {
            select: {
              id: true,
              name: true,
              slug: true,
              pricePaise: true,
              mrpPaise: true,
              stock: true,
              isActive: true,
              audience: true,
              size: true,
              category: { select: { name: true, slug: true } },
              images: { orderBy: { sortOrder: 'asc' }, take: 1 },
            },
          },
          variant: {
            select: {
              id: true,
              label: true,
              sku: true,
              pricePaise: true,
              mrpPaise: true,
              stock: true,
              isActive: true,
            },
          },
        },
      },
    },
  });

  if (!cart) {
    return { id: null, items: [], itemCount: 0, subtotalPaise: 0 };
  }

  const doctorVerification = await prisma.doctorVerification.findUnique({ where: { userId }, select: { status: true } });
  const canViewProfessional = doctorVerification?.status === 'APPROVED';
  if (!canViewProfessional) {
    await prisma.cartItem.deleteMany({
      where: { cartId: cart.id, product: { audience: ProductAudience.PROFESSIONAL } },
    });
  }
  const visibleCartItems = cart.items.filter((item) => item.product.audience !== ProductAudience.PROFESSIONAL || canViewProfessional);
  let subtotalPaise = 0;
  let itemCount = 0;

  const items = visibleCartItems.map((item) => {
    const unitPricePaise = item.variant ? item.variant.pricePaise : item.product.pricePaise;
    const availableStock = item.variant ? item.variant.stock : item.product.stock;
    const lineTotalPaise = unitPricePaise * item.quantity;
    subtotalPaise += lineTotalPaise;
    itemCount += item.quantity;

    return {
      id: item.id,
      productId: item.productId,
      variantId: item.variantId,
      quantity: item.quantity,
      unitPricePaise,
      lineTotalPaise,
      availableStock,
      product: item.product,
      variant: item.variant,
    };
  });

  return { id: cart.id, items, itemCount, subtotalPaise };
}

export async function addCartItem(
  userId: string,
  input: { productId: string; variantId?: string | null; quantity: number }
) {
  const product = await prisma.product.findUnique({
    where: { id: input.productId },
    select: { id: true, name: true, stock: true, isActive: true, audience: true },
  });

  if (!product || !product.isActive) {
    throw new HttpError(404, 'Product is unavailable or inactive.');
  }
  if (product.audience === ProductAudience.PROFESSIONAL) {
    const verification = await prisma.doctorVerification.findUnique({ where: { userId }, select: { status: true } });
    if (verification?.status !== 'APPROVED') {
      throw new HttpError(403, 'Professional products are available only to verified medical professionals.');
    }
  }

  let availableStock = product.stock;
  let variantKey = '';

  if (input.variantId) {
    const variant = await prisma.productVariant.findFirst({
      where: { id: input.variantId, productId: input.productId },
      select: { id: true, stock: true, isActive: true },
    });
    if (!variant || !variant.isActive) {
      throw new HttpError(404, 'Product variant is unavailable or inactive.');
    }
    availableStock = variant.stock;
    variantKey = variant.id;
  }

  const cart = await getOrCreateCart(userId);

  const existing = await prisma.cartItem.findUnique({
    where: {
      cartId_productId_variantKey: {
        cartId: cart.id,
        productId: input.productId,
        variantKey,
      },
    },
  });

  const targetQty = (existing?.quantity ?? 0) + input.quantity;
  if (targetQty > availableStock) {
    throw new HttpError(400, `Only ${availableStock} unit(s) available in stock.`);
  }

  if (existing) {
    await prisma.cartItem.update({
      where: { id: existing.id },
      data: { quantity: targetQty },
    });
  } else {
    await prisma.cartItem.create({
      data: {
        cartId: cart.id,
        productId: input.productId,
        variantId: input.variantId ?? null,
        variantKey,
        quantity: input.quantity,
      },
    });
  }

  return getCart(userId);
}

export async function updateCartItem(userId: string, itemId: string, quantity: number) {
  const item = await prisma.cartItem.findUnique({
    where: { id: itemId },
    include: {
      cart: { select: { userId: true } },
      product: { select: { stock: true, isActive: true, audience: true } },
      variant: { select: { stock: true, isActive: true } },
    },
  });

  if (!item) {
    throw new HttpError(404, 'Cart item not found.');
  }
  if (item.cart.userId !== userId) {
    throw new HttpError(403, 'You do not have permission to modify this cart item.');
  }

  if (!item.product.isActive || (item.variant && !item.variant.isActive)) {
    throw new HttpError(400, 'This item is no longer active.');
  }
  if (item.product.audience === ProductAudience.PROFESSIONAL) {
    const verification = await prisma.doctorVerification.findUnique({ where: { userId }, select: { status: true } });
    if (verification?.status !== 'APPROVED') {
      throw new HttpError(403, 'Professional products are available only to verified medical professionals.');
    }
  }

  const availableStock = item.variant ? item.variant.stock : item.product.stock;
  if (quantity > availableStock) {
    throw new HttpError(400, `Only ${availableStock} unit(s) available in stock.`);
  }

  await prisma.cartItem.update({
    where: { id: itemId },
    data: { quantity },
  });

  return getCart(userId);
}

export async function removeCartItem(userId: string, itemId: string) {
  const item = await prisma.cartItem.findUnique({
    where: { id: itemId },
    include: { cart: { select: { userId: true } } },
  });

  if (!item) {
    throw new HttpError(404, 'Cart item not found.');
  }
  if (item.cart.userId !== userId) {
    throw new HttpError(403, 'You do not have permission to remove this cart item.');
  }

  await prisma.cartItem.delete({ where: { id: itemId } });
  return getCart(userId);
}

export async function clearCart(userId: string) {
  const cart = await prisma.cart.findUnique({ where: { userId }, select: { id: true } });
  if (cart) {
    await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
  }
  return getCart(userId);
}
