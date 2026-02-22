import { PrismaClient } from '@prisma/client';
import * as argon2 from 'argon2';

const prisma = new PrismaClient();

async function main() {
  const email = 'demo@example.com';
  const passwordHash = await argon2.hash('Demo12345!');

  const user = await prisma.user.upsert({
    where: { email },
    update: {},
    create: {
      email,
      passwordHash,
      name: 'Demo User',
      plan: 'FREE',
      credits: 10,
      profile: {
        create: {
          profession: 'Backend Developer',
          targetRole: 'NestJS Developer',
          seniority: 'middle',
          region: 'Remote',
          salaryTarget: '2500-3500 EUR',
          language: 'ru',
          goal: 'Найти удаленную backend роль',
          skillsJson: ['TypeScript', 'NestJS', 'PostgreSQL', 'Prisma', 'Redis', 'Docker'],
        },
      },
      subscriptions: {
        create: {
          planCode: 'FREE',
          status: 'ACTIVE',
          autoRenew: false,
        },
      },
    },
    include: { profile: true },
  });

  console.log('Seeded user:', user.email);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
