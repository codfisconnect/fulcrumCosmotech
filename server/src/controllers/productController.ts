import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { InventoryReason, ProductAudience, Role } from '@prisma/client';
import { prisma } from '../config/database.js';
import {
  listProducts,
  getProductById,
  getProductBySlug,
  createProduct,
  updateProduct,
  createVariant,
  updateVariant,
  adjustStock,
  getProductStock,
  addProductImages,
  deleteProductImage,
} from '../services/productService.js';
import { sendSuccess } from '../utils/response.js';
import { HttpError } from '../middleware/errorHandler.js';

const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const createProductSchema = z.object({
  sku: z.string().trim().max(80).nullable().optional(),
  slug: z.string().trim().toLowerCase().min(2).max(150).regex(slugRegex, 'Slug must be lowercase kebab-case.'),
  name: z.string().trim().min(2).max(200),
  tagline: z.string().trim().max(300).nullable().optional(),
  description: z.string().trim().min(2).max(5000),
  categoryId: z.string().uuid('Valid categoryId is required.'),
  pricePaise: z.number().int().positive('pricePaise must be a positive integer.'),
  mrpPaise: z.number().int().positive().nullable().optional(),
  stock: z.number().int().min(0).optional(),
  size: z.string().trim().max(80).nullable().optional(),
  activeIngredients: z.array(z.string().trim().max(120)).max(50).optional(),
  skinTypes: z.array(z.string().trim().max(80)).max(20).optional(),
  usageInstructions: z.string().trim().max(2000).nullable().optional(),
  isFeatured: z.boolean().optional(),
  isActive: z.boolean().optional(),
  audience: z.nativeEnum(ProductAudience).optional(),
});

const updateProductSchema = createProductSchema.partial().refine(
  (d) => Object.keys(d).length > 0,
  { message: 'At least one field is required to update.' }
);

const createVariantSchema = z.object({
  label: z.string().trim().min(1).max(80),
  sku: z.string().trim().max(80).nullable().optional(),
  pricePaise: z.number().int().positive(),
  mrpPaise: z.number().int().positive().nullable().optional(),
  stock: z.number().int().min(0).optional(),
  isActive: z.boolean().optional(),
});

const updateVariantSchema = createVariantSchema.partial().refine(
  (d) => Object.keys(d).length > 0,
  { message: 'At least one field is required to update.' }
);

const adjustStockSchema = z.object({
  variantId: z.string().uuid().nullable().optional(),
  delta: z.number().int().refine((n) => n !== 0, 'delta cannot be zero.'),
  reason: z.nativeEnum(InventoryReason),
  note: z.string().trim().max(500).nullable().optional(),
});

const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
  search: z.string().trim().max(120).optional(),
  category: z.string().trim().max(120).optional(),
  minPricePaise: z.coerce.number().int().min(0).optional(),
  maxPricePaise: z.coerce.number().int().min(0).optional(),
  featured: z.enum(['true', 'false']).optional(),
  includeInactive: z.enum(['true', 'false']).optional(),
  sortBy: z.enum(['newest', 'price_asc', 'price_desc', 'name_asc']).optional(),
});

function isManager(req: Request): boolean {
  return req.user?.role === Role.ADMIN || req.user?.role === Role.STAFF;
}

async function canViewProfessionalProducts(req: Request): Promise<boolean> {
  if (isManager(req)) return true;
  if (!req.user) return false;
  const verification = await prisma.doctorVerification.findUnique({
    where: { userId: req.user.id },
    select: { status: true },
  });
  return verification?.status === 'APPROVED';
}

export async function list(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const q = listQuerySchema.parse(req.query);
    const result = await listProducts({
      page: q.page,
      limit: q.limit,
      search: q.search,
      category: q.category,
      minPricePaise: q.minPricePaise,
      maxPricePaise: q.maxPricePaise,
      featured: q.featured !== undefined ? q.featured === 'true' : undefined,
      includeInactive: isManager(req) && q.includeInactive === 'true',
      includeProfessional: await canViewProfessionalProducts(req),
      sortBy: q.sortBy,
    });
    sendSuccess(res, result);
  } catch (error) {
    next(error);
  }
}

export async function getById(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const product = await getProductById(req.params.id, isManager(req), await canViewProfessionalProducts(req));
    sendSuccess(res, product);
  } catch (error) {
    next(error);
  }
}

export async function getBySlug(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const product = await getProductBySlug(req.params.slug, isManager(req), await canViewProfessionalProducts(req));
    sendSuccess(res, product);
  } catch (error) {
    next(error);
  }
}

export async function create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsed = createProductSchema.parse(req.body);
    const product = await createProduct(parsed);
    sendSuccess(res, product, 'Product created successfully.', 201);
  } catch (error) {
    next(error);
  }
}

export async function update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsed = updateProductSchema.parse(req.body);
    const product = await updateProduct(req.params.id, parsed);
    sendSuccess(res, product, 'Product updated successfully.');
  } catch (error) {
    next(error);
  }
}

export async function addVariant(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsed = createVariantSchema.parse(req.body);
    const variant = await createVariant(req.params.id, parsed);
    sendSuccess(res, variant, 'Product variant created successfully.', 201);
  } catch (error) {
    next(error);
  }
}

export async function editVariant(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsed = updateVariantSchema.parse(req.body);
    const variant = await updateVariant(req.params.id, req.params.variantId, parsed);
    sendSuccess(res, variant, 'Product variant updated successfully.');
  } catch (error) {
    next(error);
  }
}

export async function getStock(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const stock = await getProductStock(req.params.id);
    sendSuccess(res, stock);
  } catch (error) {
    next(error);
  }
}

export async function postStockAdjustment(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      throw new HttpError(401, 'Authentication required.');
    }
    const parsed = adjustStockSchema.parse(req.body);
    const result = await adjustStock({
      productId: req.params.id,
      variantId: parsed.variantId,
      delta: parsed.delta,
      reason: parsed.reason,
      note: parsed.note,
      createdById: req.user.id,
    });
    sendSuccess(res, result, 'Stock adjusted successfully.');
  } catch (error) {
    next(error);
  }
}

export async function uploadImages(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const files = (req.files as Express.Multer.File[]) ?? [];
    const altText = typeof req.body?.altText === 'string' ? req.body.altText : undefined;
    const images = await addProductImages(req.params.id, files, altText);
    sendSuccess(res, images, 'Images uploaded successfully.', 201);
  } catch (error) {
    next(error);
  }
}

export async function removeImage(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await deleteProductImage(req.params.id, req.params.imageId);
    sendSuccess(res, result, 'Image deleted successfully.');
  } catch (error) {
    next(error);
  }
}
