import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function createKeyword() {
  try {
    const keywords = await prisma.keyword.createMany({
      data: [{ keyword: 'first keyword' }, { keyword: 'second keyword' }],
    });

    console.log('Keyword created successfully', keywords);
  } catch (error) {
    console.log(error.message);
  }
}

createKeyword();
prisma.$disconnect();
