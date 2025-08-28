import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function createWishlist() {
  try {
    const endUserDetail = await prisma.user.findFirst({
      where: {
        email: 'rishikesh@itobuz.com',
      },
    });

    const courseDetail = await prisma.course.findFirst({
      where: {
        name: 'Mentor Lms',
      },
    });

    const wishlistedCourse = await prisma.wishlist.create({
      data: {
        courseId: courseDetail.id,
        userId: endUserDetail.id,
      },
      include: {
        course: true,
      },
    });

    console.log('Course wishlisted successfully ', wishlistedCourse);
  } catch (error) {
    console.log(error.message);
  }
}

createWishlist();
prisma.$disconnect();
