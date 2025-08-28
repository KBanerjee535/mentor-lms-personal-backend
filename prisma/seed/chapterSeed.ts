import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function createChapter() {
  try {
    const courseDetail = await prisma.course.findFirst({
      where: {
        name: 'Mentor Lms',
      },
    });
    const chapter = await prisma.chapter.create({
      data: {
        courseId: courseDetail.id,
        title: 'chapter-1',
        description: 'chapter description',
      },
    });

    console.log('Chapter created successfully', chapter);
  } catch (error) {
    console.log(error.message);
  }
}

createChapter();
prisma.$disconnect();
