import { prisma } from '../config/database.js';
import { HttpError } from '../middleware/errorHandler.js';

async function getOrCreateWishlist(userId: string) {
  let wl = await prisma.wishlist.findUnique({ where: { userId } });
  if (!wl) {
    wl = await prisma.wishlist.create({ data: { userId } });
  }
  return wl;
}

export async function getWishlist(userId: string) {
  const wl = await prisma.wishlist.findUnique({
    where: { userId },
    include: {
      items: {
        orderBy: { createdAt: 'desc' },
        include: {
          product: {
            select: {
              id: true,
              name: true,
              slug: true,
              pricePaise: true,
              mrpPaise: true,
              isActive: true,
              images: { orderBy: { sortOrder: 'asc' }, take: 1 },
            },
          },
        },
      },
    },
  });

  return wl?.items ?? [];
}

export async function addWishlistItem(userId: string, productId: string) {
  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: { id: true, isActive: true },
  });
  if (!product || !product.isActive) {
    throw new HttpError(404, 'Product not found or inactive.');
  }

  const wl = await getOrCreateWishlist(userId);
  const existing = await prisma.wishlistItem.findUnique({
    where: { wishlistId_productId: { wishlistId: wl.id, productId } },
  });
  if (existing) {
    throw new HttpError(409, 'Product is already in your wishlist.');
  }

  await prisma.wishlistItem.create({
    data: { wishlistId: wl.id, productId },
  });

  return getWishlist(userId);
}

export async function removeWishlistItem(userId: string, productId: string) {
  const wl = await prisma.wishlist.findUnique({ where: { userId }, select: { id: true } });
  if (!wl) {
    throw new HttpError(404, 'Wishlist item not found.');
  }

  await prisma.wishlistItem.deleteMany({
    where: { wishlistId: wl.id, productId },
  });

  return getWishlist(userId);
}
