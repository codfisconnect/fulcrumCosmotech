import bcrypt from 'bcryptjs';
import { Role } from '@prisma/client';
import { prisma } from '../config/database.js';
import { HttpError } from '../middleware/errorHandler.js';
import { signToken } from '../utils/token.js';

const BCRYPT_ROUNDS = 12;

const PUBLIC_USER_SELECT = {
  id: true,
  email: true,
  fullName: true,
  phone: true,
  clinicName: true,
  role: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
  doctorVerification: { select: { status: true, submittedAt: true, reviewedAt: true, reviewNote: true } },
  channelPartner: { select: { id: true, status: true, commissionRateBps: true } },
} as const;

export interface RegisterInput {
  email: string;
  password: string;
  fullName: string;
  phone?: string;
  clinicName?: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface UpdateProfileInput {
  fullName?: string;
  phone?: string | null;
  clinicName?: string | null;
}

export interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
}

export async function registerUser(input: RegisterInput) {
  const email = input.email.trim().toLowerCase();

  const existing = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });

  if (existing) {
    throw new HttpError(409, 'An account with this email already exists.');
  }

  const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);

  // Public registration can ONLY create CUSTOMER accounts.
  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      fullName: input.fullName.trim(),
      phone: input.phone?.trim() || null,
      clinicName: input.clinicName?.trim() || null,
      role: Role.CUSTOMER,
      isActive: true,
    },
    select: PUBLIC_USER_SELECT,
  });

  const token = signToken({
    id: user.id,
    email: user.email,
    role: user.role,
  });

  return { token, user };
}

export async function loginUser(input: LoginInput) {
  const email = input.email.trim().toLowerCase();

  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user || !user.isActive) {
    throw new HttpError(401, 'Invalid email or password.');
  }

  const validPassword = await bcrypt.compare(input.password, user.passwordHash);
  if (!validPassword) {
    throw new HttpError(401, 'Invalid email or password.');
  }

  const token = signToken({
    id: user.id,
    email: user.email,
    role: user.role,
  });

  const safeUser = {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    phone: user.phone,
    clinicName: user.clinicName,
    role: user.role,
    isActive: user.isActive,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    doctorVerification: await prisma.doctorVerification.findUnique({ where: { userId: user.id }, select: { status: true, submittedAt: true, reviewedAt: true, reviewNote: true } }),
    channelPartner: await prisma.channelPartner.findUnique({ where: { userId: user.id }, select: { id: true, status: true, commissionRateBps: true } }),
  };

  return { token, user: safeUser };
}

export async function getUserProfile(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: PUBLIC_USER_SELECT,
  });

  if (!user || !user.isActive) {
    throw new HttpError(404, 'User account not found.');
  }

  return user;
}

export async function updateUserProfile(userId: string, input: UpdateProfileInput) {
  const data: {
    fullName?: string;
    phone?: string | null;
    clinicName?: string | null;
  } = {};

  if (input.fullName !== undefined) {
    data.fullName = input.fullName.trim();
  }
  if (input.phone !== undefined) {
    data.phone = input.phone === null ? null : input.phone.trim() || null;
  }
  if (input.clinicName !== undefined) {
    data.clinicName = input.clinicName === null ? null : input.clinicName.trim() || null;
  }

  return prisma.user.update({
    where: { id: userId },
    data,
    select: PUBLIC_USER_SELECT,
  });
}

export async function changeUserPassword(userId: string, input: ChangePasswordInput) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, passwordHash: true, isActive: true },
  });

  if (!user || !user.isActive) {
    throw new HttpError(404, 'User account not found.');
  }

  const isCurrentValid = await bcrypt.compare(input.currentPassword, user.passwordHash);
  if (!isCurrentValid) {
    throw new HttpError(400, 'Current password is incorrect.');
  }

  const isSamePassword = await bcrypt.compare(input.newPassword, user.passwordHash);
  if (isSamePassword) {
    throw new HttpError(400, 'New password must be different from your current password.');
  }

  const passwordHash = await bcrypt.hash(input.newPassword, BCRYPT_ROUNDS);

  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash },
  });

  return { updated: true };
}
