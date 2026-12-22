import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seed script ready. Add catalog seed records after initial migration approval.');
  // Note: Admin user creation is intentionally excluded from default seeding.
  // Use `npm run seed:admin` with ADMIN_EMAIL and ADMIN_PASSWORD env variables.
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
