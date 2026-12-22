import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { Role } from '@prisma/client';
import {
  listCategories,
  getCategoryBySlug,
  createCategory,
  updateCategory,
  deactivateOrDeleteCategory,
} from '../services/categoryService.js';
import { sendSuccess } from '../utils/response.js';

const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const createCategorySchema = z.object({
  slug: z.string().trim().toLowerCase().min(2).max(100).regex(slugRegex, 'Slug must be lowercase kebab-case.'),
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().max(1000).nullable().optional(),
  sortOrder: z.number().int().min(0).max(10000).optional(),
  isActive: z.boolean().optional(),
});

const updateCategorySchema = createCategorySchema.partial().refine(
  (d) => Object.keys(d).length > 0,
  { message: 'At least one field is required to update.' }
);

function isManager(req: Request): boolean {
  return req.user?.role === Role.ADMIN || req.user?.role === Role.STAFF;
}

export async function list(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const includeInactive = isManager(req) && req.query.includeInactive === 'true';
    const categories = await listCategories(includeInactive);
    sendSuccess(res, categories);
  } catch (error) {
    next(error);
  }
}

export async function getBySlug(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const category = await getCategoryBySlug(req.params.slug, isManager(req));
    sendSuccess(res, category);
  } catch (error) {
    next(error);
  }
}

export async function create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsed = createCategorySchema.parse(req.body);
    const category = await createCategory(parsed);
    sendSuccess(res, category, 'Category created successfully.', 201);
  } catch (error) {
    next(error);
  }
}

export async function update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsed = updateCategorySchema.parse(req.body);
    const category = await updateCategory(req.params.id, parsed);
    sendSuccess(res, category, 'Category updated successfully.');
  } catch (error) {
    next(error);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await deactivateOrDeleteCategory(req.params.id);
    sendSuccess(res, result, 'Category removed or deactivated successfully.');
  } catch (error) {
    next(error);
  }
}
