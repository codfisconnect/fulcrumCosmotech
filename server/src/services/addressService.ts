import { prisma } from '../config/database.js';
import { HttpError } from '../middleware/errorHandler.js';

export interface AddressInput {
  fullName: string;
  phone: string;
  clinicName?: string | null;
  line1: string;
  line2?: string | null;
  city: string;
  state: string;
  postalCode: string;
  isDefault?: boolean;
}

export async function listAddresses(userId: string) {
  return prisma.address.findMany({
    where: { userId },
    orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
  });
}

export async function createAddress(userId: string, input: AddressInput) {
  return prisma.$transaction(async (tx) => {
    const count = await tx.address.count({ where: { userId } });
    const shouldBeDefault = input.isDefault === true || count === 0;

    if (shouldBeDefault) {
      await tx.address.updateMany({
        where: { userId, isDefault: true },
        data: { isDefault: false },
      });
    }

    return tx.address.create({
      data: {
        userId,
        fullName: input.fullName.trim(),
        phone: input.phone.trim(),
        clinicName: input.clinicName?.trim() || null,
        line1: input.line1.trim(),
        line2: input.line2?.trim() || null,
        city: input.city.trim(),
        state: input.state.trim(),
        postalCode: input.postalCode.trim(),
        isDefault: shouldBeDefault,
      },
    });
  });
}

export async function updateAddress(userId: string, addressId: string, input: Partial<AddressInput>) {
  const existing = await prisma.address.findUnique({ where: { id: addressId } });
  if (!existing) {
    throw new HttpError(404, 'Address not found.');
  }
  if (existing.userId !== userId) {
    throw new HttpError(403, 'You do not have permission to modify this address.');
  }

  return prisma.$transaction(async (tx) => {
    if (input.isDefault === true) {
      await tx.address.updateMany({
        where: { userId, isDefault: true, id: { not: addressId } },
        data: { isDefault: false },
      });
    }

    return tx.address.update({
      where: { id: addressId },
      data: {
        ...(input.fullName !== undefined ? { fullName: input.fullName.trim() } : {}),
        ...(input.phone !== undefined ? { phone: input.phone.trim() } : {}),
        ...(input.clinicName !== undefined
          ? { clinicName: input.clinicName === null ? null : input.clinicName.trim() || null }
          : {}),
        ...(input.line1 !== undefined ? { line1: input.line1.trim() } : {}),
        ...(input.line2 !== undefined
          ? { line2: input.line2 === null ? null : input.line2.trim() || null }
          : {}),
        ...(input.city !== undefined ? { city: input.city.trim() } : {}),
        ...(input.state !== undefined ? { state: input.state.trim() } : {}),
        ...(input.postalCode !== undefined ? { postalCode: input.postalCode.trim() } : {}),
        ...(input.isDefault !== undefined ? { isDefault: input.isDefault } : {}),
      },
    });
  });
}

export async function deleteAddress(userId: string, addressId: string) {
  const existing = await prisma.address.findUnique({ where: { id: addressId } });
  if (!existing) {
    throw new HttpError(404, 'Address not found.');
  }
  if (existing.userId !== userId) {
    throw new HttpError(403, 'You do not have permission to delete this address.');
  }

  await prisma.address.delete({ where: { id: addressId } });
  return { deleted: true, id: addressId };
}
