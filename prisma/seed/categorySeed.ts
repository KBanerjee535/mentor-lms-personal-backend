import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function createCategory() {
  try {
    const categories = await prisma.category.createMany({
      data: [
        { name: 'Artificial intelligence', slug: 'artificial-intelligence-1' },
        { name: 'Machine learning', slug: 'machine-learning-1' },
      ],
    });

    console.log('Category created successfully', categories);
  } catch (error) {
    console.log(error.message);
  }
}

createCategory();
prisma.$disconnect();
