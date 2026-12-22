import { prisma } from '../config/database.js';
import { HttpError } from '../middleware/errorHandler.js';

export interface CreateTechnologyInput {
  slug: string;
  name: string;
  category: string;
  tagline?: string | null;
  description: string;
  imageUrl: string;
  imagePublicId?: string | null;
  wavelength?: string | null;
  powerOutput?: string | null;
  coolingSystem?: string | null;
  applications?: string[];
  benefits?: string[];
  isProfessionalOnly?: boolean;
  isActive?: boolean;
}

export interface UpdateTechnologyInput extends Partial<CreateTechnologyInput> {}

export async function listTechnologies(includeInactive = false) {
  return prisma.technology.findMany({
    where: includeInactive ? undefined : { isActive: true },
    orderBy: { createdAt: 'desc' },
  });
}

export async function getTechnologyByIdOrSlug(idOrSlug: string, includeInactive = false) {
  const tech = await prisma.technology.findFirst({
    where: {
      OR: [{ id: idOrSlug }, { slug: idOrSlug }],
    },
  });

  if (!tech || (!includeInactive && !tech.isActive)) {
    throw new HttpError(404, 'Technology not found.');
  }

  return tech;
}

export async function createTechnology(input: CreateTechnologyInput) {
  const slug = input.slug.trim().toLowerCase();
  const dup = await prisma.technology.findUnique({ where: { slug }, select: { id: true } });
  if (dup) {
    throw new HttpError(409, 'A technology with this slug already exists.');
  }

  return prisma.technology.create({
    data: {
      slug,
      name: input.name.trim(),
      category: input.category.trim(),
      tagline: input.tagline?.trim() || null,
      description: input.description.trim(),
      imageUrl: input.imageUrl.trim(),
      imagePublicId: input.imagePublicId?.trim() || null,
      wavelength: input.wavelength?.trim() || null,
      powerOutput: input.powerOutput?.trim() || null,
      coolingSystem: input.coolingSystem?.trim() || null,
      applications: input.applications ?? [],
      benefits: input.benefits ?? [],
      isProfessionalOnly: input.isProfessionalOnly ?? true,
      isActive: input.isActive ?? true,
    },
  });
}

export async function updateTechnology(id: string, input: UpdateTechnologyInput) {
  const existing = await prisma.technology.findUnique({ where: { id }, select: { id: true, slug: true } });
  if (!existing) {
    throw new HttpError(404, 'Technology not found.');
  }

  if (input.slug !== undefined) {
    const normalizedSlug = input.slug.trim().toLowerCase();
    if (normalizedSlug !== existing.slug) {
      const dup = await prisma.technology.findUnique({ where: { slug: normalizedSlug }, select: { id: true } });
      if (dup) throw new HttpError(409, 'A technology with this slug already exists.');
    }
  }

  return prisma.technology.update({
    where: { id },
    data: {
      ...(input.slug !== undefined ? { slug: input.slug.trim().toLowerCase() } : {}),
      ...(input.name !== undefined ? { name: input.name.trim() } : {}),
      ...(input.category !== undefined ? { category: input.category.trim() } : {}),
      ...(input.tagline !== undefined ? { tagline: input.tagline?.trim() || null } : {}),
      ...(input.description !== undefined ? { description: input.description.trim() } : {}),
      ...(input.imageUrl !== undefined ? { imageUrl: input.imageUrl.trim() } : {}),
      ...(input.imagePublicId !== undefined ? { imagePublicId: input.imagePublicId?.trim() || null } : {}),
      ...(input.wavelength !== undefined ? { wavelength: input.wavelength?.trim() || null } : {}),
      ...(input.powerOutput !== undefined ? { powerOutput: input.powerOutput?.trim() || null } : {}),
      ...(input.coolingSystem !== undefined ? { coolingSystem: input.coolingSystem?.trim() || null } : {}),
      ...(input.applications !== undefined ? { applications: input.applications } : {}),
      ...(input.benefits !== undefined ? { benefits: input.benefits } : {}),
      ...(input.isProfessionalOnly !== undefined ? { isProfessionalOnly: input.isProfessionalOnly } : {}),
      ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
    },
  });
}
