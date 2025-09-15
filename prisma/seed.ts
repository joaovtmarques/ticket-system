import { PrismaClient, CategoryType } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const problemCategories = [
    'Sistemas',
    'Internet/EBNet',
    'Hardware',
    'Outros',
  ];

  const supportCategories = [
    'Manutenção de Hardware',
    'Atualização de Software',
    'Rede',
    'Palestra/Videoconferência',
  ];

  for (const categoryName of supportCategories) {
    await prisma.category.upsert({
      where: { name: categoryName },
      update: {},
      create: {
        name: categoryName,
        type: CategoryType.SUPPORT,
      },
    });
  }

  for (const categoryName of problemCategories) {
    await prisma.category.upsert({
      where: { name: categoryName },
      update: {},
      create: {
        name: categoryName,
        type: CategoryType.PROBLEM,
      },
    });
  }

  console.log('Seeding completed successfully');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
