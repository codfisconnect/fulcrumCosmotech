import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { Role } from '@prisma/client';
import {
  listTechnologies,
  getTechnologyByIdOrSlug,
  createTechnology,
  updateTechnology,
} from '../services/technologyService.js';
import { sendSuccess } from '../utils/response.js';

const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const createTechSchema = z.object({
  slug: z.string().trim().toLowerCase().min(2).max(150).regex(slugRegex, 'Slug must be lowercase kebab-case.'),
  name: z.string().trim().min(2).max(200),
  category: z.string().trim().min(2).max(120),
  tagline: z.string().trim().max(300).nullable().optional(),
  description: z.string().trim().min(2).max(5000),
  imageUrl: z.string().trim().url('Valid imageUrl is required.').max(1000),
  imagePublicId: z.string().trim().max(255).nullable().optional(),
  wavelength: z.string().trim().max(150).nullable().optional(),
  powerOutput: z.string().trim().max(150).nullable().optional(),
  coolingSystem: z.string().trim().max(150).nullable().optional(),
  applications: z.array(z.string().trim().max(200)).max(30).optional(),
  benefits: z.array(z.string().trim().max(200)).max(30).optional(),
  isProfessionalOnly: z.boolean().optional(),
  isActive: z.boolean().optional(),
});

const updateTechSchema = createTechSchema.partial().refine(
  (d) => Object.keys(d).length > 0,
  { message: 'At least one field is required to update.' }
);

function isManager(req: Request): boolean {
  return req.user?.role === Role.ADMIN || req.user?.role === Role.STAFF;
}

export async function list(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const includeInactive = isManager(req) && req.query.includeInactive === 'true';
    const items = await listTechnologies(includeInactive);
    sendSuccess(res, items);
  } catch (error) {
    next(error);
  }
}

export async function getOne(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const item = await getTechnologyByIdOrSlug(req.params.idOrSlug, isManager(req));
    sendSuccess(res, item);
  } catch (error) {
    next(error);
  }
}

export async function create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsed = createTechSchema.parse(req.body);
    const item = await createTechnology(parsed);
    sendSuccess(res, item, 'Technology created successfully.', 201);
  } catch (error) {
    next(error);
  }
}

export async function update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsed = updateTechSchema.parse(req.body);
    const item = await updateTechnology(req.params.id, parsed);
    sendSuccess(res, item, 'Technology updated successfully.');
  } catch (error) {
    next(error);
  }
}
