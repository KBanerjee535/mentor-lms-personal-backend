import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function createCourse() {
  try {
    const categoryDetail = await prisma.category.findFirst({
      where: {
        name: 'Artificial intelligence',
      },
    });

    const keywordsDetail = await prisma.keyword.findFirst({
      where: {
        keyword: 'first keyword',
      },
    });

    const adminDetail = await prisma.user.findFirst({
      where: {
        email: 'sudeep@itobuz.com',
      },
    });

    const course = await prisma.course.create({
      data: {
        name: 'Mentor Lms',
        description: 'course description',
        difficulty: 5,
        creatorId: adminDetail.id,
        price: 432,
        keywords: {
          connect: [{ id: keywordsDetail.id }],
        },
        categories: {
          connect: [{ id: categoryDetail.id }],
        },
        courseStatus: true
      },
    });

    console.log('Courses created successfully', course);
  } catch (error) {
    console.log(error.message);
  }
}

createCourse();
prisma.$disconnect();
