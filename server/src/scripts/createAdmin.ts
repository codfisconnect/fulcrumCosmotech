import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import { Role } from '@prisma/client';
import { prisma } from '../config/database.js';

dotenv.config();

async function createAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const fullName = process.env.ADMIN_FULL_NAME?.trim() || 'Fulcrum Administrator';
  const phone = process.env.ADMIN_PHONE?.trim() || null;

  if (!email || !password) {
    console.error('ERROR: ADMIN_EMAIL and ADMIN_PASSWORD environment variables are required.');
    process.exit(1);
  }

  if (password.length < 10) {
    console.error('ERROR: ADMIN_PASSWORD must be at least 10 characters long.');
    process.exit(1);
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const admin = await prisma.user.upsert({
    where: { email },
    update: {
      role: Role.ADMIN,
      isActive: true,
    },
    create: {
      email,
      passwordHash,
      fullName,
      phone,
      role: Role.ADMIN,
      isActive: true,
    },
    select: { id: true, email: true, fullName: true, role: true },
  });

  console.log('Admin account ready:', admin);
}

createAdmin()
  .catch((error) => {
    console.error('Failed to initialize admin account:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
