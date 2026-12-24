import { InventoryReason, Prisma, ProductAudience } from '@prisma/client';
import { prisma } from '../config/database.js';
import { HttpError } from '../middleware/errorHandler.js';
import { deleteCloudinaryImage, uploadProductImageBuffer } from './storageService.js';

const PRODUCT_INCLUDE = {
  category: { select: { id: true, name: true, slug: true, isActive: true } },
  images: { orderBy: { sortOrder: 'asc' as const } },
  variants: { orderBy: { createdAt: 'asc' as const } },
} as const;

export interface ListProductsQuery {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  minPricePaise?: number;
  maxPricePaise?: number;
  featured?: boolean;
  includeInactive?: boolean;
  includeProfessional?: boolean;
  sortBy?: 'newest' | 'price_asc' | 'price_desc' | 'name_asc';
}

export interface CreateProductInput {
  sku?: string | null;
  slug: string;
  name: string;
  tagline?: string | null;
  description: string;
  categoryId: string;
  pricePaise: number;
  mrpPaise?: number | null;
  stock?: number;
  size?: string | null;
  activeIngredients?: string[];
  skinTypes?: string[];
  usageInstructions?: string | null;
  isFeatured?: boolean;
  isActive?: boolean;
  audience?: ProductAudience;
}

export interface UpdateProductInput extends Partial<CreateProductInput> {}

export interface CreateVariantInput {
  label: string;
  sku?: string | null;
  pricePaise: number;
  mrpPaise?: number | null;
  stock?: number;
  isActive?: boolean;
}

export interface UpdateVariantInput extends Partial<CreateVariantInput> {}

export interface StockAdjustmentInput {
  productId: string;
  variantId?: string | null;
  delta: number;
  reason: InventoryReason;
  note?: string | null;
  createdById: string;
}

export async function listProducts(query: ListProductsQuery) {
  const page = Math.max(1, query.page ?? 1);
  const limit = Math.min(50, Math.max(1, query.limit ?? 12));
  const skip = (page - 1) * limit;

  const where: Prisma.ProductWhereInput = {};

  if (!query.includeInactive) {
    where.isActive = true;
  }
  if (!query.includeProfessional) {
    where.audience = ProductAudience.PERSONAL;
  }

  if (query.featured !== undefined) {
    where.isFeatured = query.featured;
  }

  if (query.category) {
    where.category = {
      OR: [{ slug: query.category }, { id: query.category }],
    };
  }

  if (query.minPricePaise !== undefined || query.maxPricePaise !== undefined) {
    where.pricePaise = {
      ...(query.minPricePaise !== undefined ? { gte: query.minPricePaise } : {}),
      ...(query.maxPricePaise !== undefined ? { lte: query.maxPricePaise } : {}),
    };
  }

  if (query.search) {
    const q = query.search.trim();
    where.OR = [
      { name: { contains: q, mode: 'insensitive' } },
      { tagline: { contains: q, mode: 'insensitive' } },
      { description: { contains: q, mode: 'insensitive' } },
      { sku: { contains: q, mode: 'insensitive' } },
    ];
  }

  let orderBy: Prisma.ProductOrderByWithRelationInput | Prisma.ProductOrderByWithRelationInput[] = [{ isFeatured: 'desc' }, { createdAt: 'desc' }];
  if (query.sortBy === 'price_asc') orderBy = { pricePaise: 'asc' };
  else if (query.sortBy === 'price_desc') orderBy = { pricePaise: 'desc' };
  else if (query.sortBy === 'name_asc') orderBy = { name: 'asc' };

  const [items, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: PRODUCT_INCLUDE,
      orderBy,
      skip,
      take: limit,
    }),
    prisma.product.count({ where }),
  ]);

  return {
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function getProductById(id: string, includeInactive = false, includeProfessional = false) {
  const product = await prisma.product.findUnique({
    where: { id },
    include: PRODUCT_INCLUDE,
  });

  if (!product || (!includeInactive && !product.isActive) || (!includeProfessional && product.audience === ProductAudience.PROFESSIONAL)) {
    throw new HttpError(404, 'Product not found.');
  }

  return product;
}

export async function getProductBySlug(slug: string, includeInactive = false, includeProfessional = false) {
  const product = await prisma.product.findUnique({
    where: { slug },
    include: PRODUCT_INCLUDE,
  });

  if (!product || (!includeInactive && !product.isActive) || (!includeProfessional && product.audience === ProductAudience.PROFESSIONAL)) {
    throw new HttpError(404, 'Product not found.');
  }

  return product;
}

export async function createProduct(input: CreateProductInput) {
  const slug = input.slug.trim().toLowerCase();
  const sku = input.sku?.trim() || null;

  const category = await prisma.category.findUnique({
    where: { id: input.categoryId },
    select: { id: true },
  });
  if (!category) {
    throw new HttpError(400, 'Referenced category does not exist.');
  }

  const dupSlug = await prisma.product.findUnique({ where: { slug }, select: { id: true } });
  if (dupSlug) {
    throw new HttpError(409, 'A product with this slug already exists.');
  }

  if (sku) {
    const dupSku = await prisma.product.findUnique({ where: { sku }, select: { id: true } });
    if (dupSku) {
      throw new HttpError(409, 'A product with this SKU already exists.');
    }
  }

  return prisma.product.create({
    data: {
      sku,
      slug,
      name: input.name.trim(),
      tagline: input.tagline?.trim() || null,
      description: input.description.trim(),
      categoryId: input.categoryId,
      pricePaise: input.pricePaise,
      mrpPaise: input.mrpPaise ?? null,
      stock: input.stock ?? 0,
      size: input.size?.trim() || null,
      activeIngredients: input.activeIngredients ?? [],
      skinTypes: input.skinTypes ?? [],
      usageInstructions: input.usageInstructions?.trim() || null,
      isFeatured: input.isFeatured ?? false,
      isActive: input.isActive ?? true,
      audience: input.audience ?? ProductAudience.PERSONAL,
    },
    include: PRODUCT_INCLUDE,
  });
}

export async function updateProduct(id: string, input: UpdateProductInput) {
  const existing = await prisma.product.findUnique({
    where: { id },
    select: { id: true, slug: true, sku: true },
  });
  if (!existing) {
    throw new HttpError(404, 'Product not found.');
  }

  if (input.categoryId !== undefined) {
    const cat = await prisma.category.findUnique({
      where: { id: input.categoryId },
      select: { id: true },
    });
    if (!cat) {
      throw new HttpError(400, 'Referenced category does not exist.');
    }
  }

  if (input.slug !== undefined) {
    const normalizedSlug = input.slug.trim().toLowerCase();
    if (normalizedSlug !== existing.slug) {
      const dup = await prisma.product.findUnique({ where: { slug: normalizedSlug }, select: { id: true } });
      if (dup) throw new HttpError(409, 'A product with this slug already exists.');
    }
  }

  if (input.sku !== undefined && input.sku !== null && input.sku.trim() !== '') {
    const normalizedSku = input.sku.trim();
    if (normalizedSku !== existing.sku) {
      const dup = await prisma.product.findUnique({ where: { sku: normalizedSku }, select: { id: true } });
      if (dup) throw new HttpError(409, 'A product with this SKU already exists.');
    }
  }

  return prisma.product.update({
    where: { id },
    data: {
      ...(input.sku !== undefined ? { sku: input.sku?.trim() || null } : {}),
      ...(input.slug !== undefined ? { slug: input.slug.trim().toLowerCase() } : {}),
      ...(input.name !== undefined ? { name: input.name.trim() } : {}),
      ...(input.tagline !== undefined ? { tagline: input.tagline?.trim() || null } : {}),
      ...(input.description !== undefined ? { description: input.description.trim() } : {}),
      ...(input.categoryId !== undefined ? { categoryId: input.categoryId } : {}),
      ...(input.pricePaise !== undefined ? { pricePaise: input.pricePaise } : {}),
      ...(input.mrpPaise !== undefined ? { mrpPaise: input.mrpPaise } : {}),
      ...(input.stock !== undefined ? { stock: input.stock } : {}),
      ...(input.size !== undefined ? { size: input.size?.trim() || null } : {}),
      ...(input.activeIngredients !== undefined ? { activeIngredients: input.activeIngredients } : {}),
      ...(input.skinTypes !== undefined ? { skinTypes: input.skinTypes } : {}),
      ...(input.usageInstructions !== undefined
        ? { usageInstructions: input.usageInstructions?.trim() || null }
        : {}),
      ...(input.isFeatured !== undefined ? { isFeatured: input.isFeatured } : {}),
      ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
      ...(input.audience !== undefined ? { audience: input.audience } : {}),
    },
    include: PRODUCT_INCLUDE,
  });
}

// ---------- Variants ----------

export async function createVariant(productId: string, input: CreateVariantInput) {
  const product = await prisma.product.findUnique({ where: { id: productId }, select: { id: true } });
  if (!product) {
    throw new HttpError(404, 'Product not found.');
  }

  const sku = input.sku?.trim() || null;
  if (sku) {
    const dup = await prisma.productVariant.findUnique({ where: { sku }, select: { id: true } });
    if (dup) throw new HttpError(409, 'A variant with this SKU already exists.');
  }

  return prisma.productVariant.create({
    data: {
      productId,
      label: input.label.trim(),
      sku,
      pricePaise: input.pricePaise,
      mrpPaise: input.mrpPaise ?? null,
      stock: input.stock ?? 0,
      isActive: input.isActive ?? true,
    },
  });
}

export async function updateVariant(productId: string, variantId: string, input: UpdateVariantInput) {
  const existing = await prisma.productVariant.findFirst({
    where: { id: variantId, productId },
    select: { id: true, sku: true },
  });
  if (!existing) {
    throw new HttpError(404, 'Product variant not found.');
  }

  if (input.sku !== undefined && input.sku !== null && input.sku.trim() !== '') {
    const normalizedSku = input.sku.trim();
    if (normalizedSku !== existing.sku) {
      const dup = await prisma.productVariant.findUnique({ where: { sku: normalizedSku }, select: { id: true } });
      if (dup) throw new HttpError(409, 'A variant with this SKU already exists.');
    }
  }

  return prisma.productVariant.update({
    where: { id: variantId },
    data: {
      ...(input.label !== undefined ? { label: input.label.trim() } : {}),
      ...(input.sku !== undefined ? { sku: input.sku?.trim() || null } : {}),
      ...(input.pricePaise !== undefined ? { pricePaise: input.pricePaise } : {}),
      ...(input.mrpPaise !== undefined ? { mrpPaise: input.mrpPaise } : {}),
      ...(input.stock !== undefined ? { stock: input.stock } : {}),
      ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
    },
  });
}

// ---------- Transactional Inventory ----------

export async function adjustStock(input: StockAdjustmentInput) {
  if (input.delta === 0) {
    throw new HttpError(400, 'Stock adjustment delta cannot be zero.');
  }

  return prisma.$transaction(async (tx) => {
    let beforeStock: number;
    let afterStock: number;

    if (input.variantId) {
      const variant = await tx.productVariant.findFirst({
        where: { id: input.variantId, productId: input.productId },
        select: { id: true, stock: true },
      });
      if (!variant) {
        throw new HttpError(404, 'Product variant not found.');
      }

      beforeStock = variant.stock;
      afterStock = beforeStock + input.delta;
      if (afterStock < 0) {
        throw new HttpError(400, 'Insufficient stock: adjustment would result in negative inventory.');
      }

      await tx.productVariant.update({
        where: { id: variant.id },
        data: { stock: afterStock },
      });
    } else {
      const product = await tx.product.findUnique({
        where: { id: input.productId },
        select: { id: true, stock: true },
      });
      if (!product) {
        throw new HttpError(404, 'Product not found.');
      }

      beforeStock = product.stock;
      afterStock = beforeStock + input.delta;
      if (afterStock < 0) {
        throw new HttpError(400, 'Insufficient stock: adjustment would result in negative inventory.');
      }

      await tx.product.update({
        where: { id: product.id },
        data: { stock: afterStock },
      });
    }

    const adjustment = await tx.inventoryAdjustment.create({
      data: {
        productId: input.productId,
        variantId: input.variantId ?? null,
        delta: input.delta,
        beforeStock,
        afterStock,
        reason: input.reason,
        note: input.note?.trim() || null,
        createdById: input.createdById,
      },
    });

    return { beforeStock, afterStock, adjustment };
  });
}

export async function getProductStock(productId: string) {
  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: {
      id: true,
      name: true,
      stock: true,
      variants: {
        select: { id: true, label: true, sku: true, stock: true, isActive: true },
        orderBy: { createdAt: 'asc' },
      },
    },
  });
  if (!product) {
    throw new HttpError(404, 'Product not found.');
  }
  return product;
}

// ---------- Images (Cloudinary) ----------

export async function addProductImages(
  productId: string,
  files: Express.Multer.File[],
  altText?: string
) {
  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: { id: true },
  });
  if (!product) {
    throw new HttpError(404, 'Product not found.');
  }
  if (!files.length) {
    throw new HttpError(400, 'At least one image file is required.');
  }

  const maxSort = await prisma.productImage.aggregate({
    where: { productId },
    _max: { sortOrder: true },
  });
  let nextSort = (maxSort._max.sortOrder ?? -1) + 1;

  const created = [];
  for (const file of files) {
    const uploaded = await uploadProductImageBuffer(file.buffer, file.originalname);
    const img = await prisma.productImage.create({
      data: {
        productId,
        url: uploaded.url,
        publicId: uploaded.publicId,
        altText: altText?.trim() || null,
        sortOrder: nextSort++,
      },
    });
    created.push(img);
  }

  return created;
}

export async function deleteProductImage(productId: string, imageId: string) {
  const image = await prisma.productImage.findFirst({
    where: { id: imageId, productId },
  });
  if (!image) {
    throw new HttpError(404, 'Product image not found.');
  }

  await deleteCloudinaryImage(image.publicId);
  await prisma.productImage.delete({ where: { id: image.id } });
  return { deleted: true, id: image.id };
}
