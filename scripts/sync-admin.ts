import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

try {
  process.loadEnvFile();
} catch {
  // .env is optional when the variables are supplied by the environment.
}

const prisma = new PrismaClient();

async function main() {
  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || '';

  if (!email) {
    throw new Error('Set ADMIN_EMAIL before running npm run admin:sync.');
  }
  if (!password || password.length < 8) {
    throw new Error('Set ADMIN_PASSWORD to at least 8 characters before running npm run admin:sync.');
  }

  const existing =
    (await prisma.user.findUnique({ where: { email } })) ??
    (await prisma.user.findFirst({ where: { email: { equals: email, mode: 'insensitive' } } }));

  if (existing && existing.role !== 'ADMIN') {
    throw new Error(
      `The account for ${email} exists as a ${existing.role}. Refusing to change its role automatically.`,
    );
  }

  const passwordHash = await bcrypt.hash(password, 12);

  if (existing) {
    await prisma.user.update({
      where: { id: existing.id },
      data: { passwordHash },
    });
    console.log(`Updated the password hash for existing admin ${email}. No accounts were deleted.`);
  } else {
    await prisma.user.create({
      data: {
        name: process.env.ADMIN_NAME || 'Bubble & Bloom Admin',
        email,
        passwordHash,
        role: 'ADMIN',
      },
    });
    console.log(`Created the configured admin ${email}. No existing accounts were changed.`);
  }
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
