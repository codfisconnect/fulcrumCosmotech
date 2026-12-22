import { prisma } from '../config/database.js';
import { HttpError } from '../middleware/errorHandler.js';

export interface CreateCategoryInput {
  slug: string;
  name: string;
  description?: string | null;
  sortOrder?: number;
  isActive?: boolean;
}

export interface UpdateCategoryInput {
  slug?: string;
  name?: string;
  description?: string | null;
  sortOrder?: number;
  isActive?: boolean;
}

export async function listCategories(includeInactive = false) {
  return prisma.category.findMany({
    where: includeInactive ? undefined : { isActive: true },
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    include: {
      _count: {
        select: { products: { where: { isActive: true } } },
      },
    },
  });
}

export async function getCategoryBySlug(slug: string, includeInactive = false) {
  const category = await prisma.category.findUnique({
    where: { slug },
    include: {
      _count: {
        select: { products: { where: { isActive: true } } },
      },
    },
  });

  if (!category || (!includeInactive && !category.isActive)) {
    throw new HttpError(404, 'Category not found.');
  }

  return category;
}

export async function createCategory(input: CreateCategoryInput) {
  const slug = input.slug.trim().toLowerCase();
  const existing = await prisma.category.findUnique({ where: { slug }, select: { id: true } });
  if (existing) {
    throw new HttpError(409, 'A category with this slug already exists.');
  }

  return prisma.category.create({
    data: {
      slug,
      name: input.name.trim(),
      description: input.description?.trim() || null,
      sortOrder: input.sortOrder ?? 0,
      isActive: input.isActive ?? true,
    },
  });
}

export async function updateCategory(id: string, input: UpdateCategoryInput) {
  const existing = await prisma.category.findUnique({ where: { id }, select: { id: true, slug: true } });
  if (!existing) {
    throw new HttpError(404, 'Category not found.');
  }

  if (input.slug !== undefined) {
    const normalizedSlug = input.slug.trim().toLowerCase();
    if (normalizedSlug !== existing.slug) {
      const dup = await prisma.category.findUnique({ where: { slug: normalizedSlug }, select: { id: true } });
      if (dup) {
        throw new HttpError(409, 'A category with this slug already exists.');
      }
    }
  }

  return prisma.category.update({
    where: { id },
    data: {
      ...(input.slug !== undefined ? { slug: input.slug.trim().toLowerCase() } : {}),
      ...(input.name !== undefined ? { name: input.name.trim() } : {}),
      ...(input.description !== undefined
        ? { description: input.description === null ? null : input.description.trim() || null }
        : {}),
      ...(input.sortOrder !== undefined ? { sortOrder: input.sortOrder } : {}),
      ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
    },
  });
}

export async function deactivateOrDeleteCategory(id: string) {
  const existing = await prisma.category.findUnique({
    where: { id },
    include: { _count: { select: { products: true } } },
  });

  if (!existing) {
    throw new HttpError(404, 'Category not found.');
  }

  if (existing._count.products > 0) {
    // Safe deactivation when products still reference this category
    return prisma.category.update({
      where: { id },
      data: { isActive: false },
    });
  }

  return prisma.category.delete({ where: { id } });
}
