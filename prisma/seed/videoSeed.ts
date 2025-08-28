import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function videoKeyword() {
  try {
    const adminDetail = await prisma.user.findFirst({
      where: {
        email: 'sudeep@itobuz.com',
      },
    });

    const video = await prisma.video.createMany({
      data: [
        {
          adminId: adminDetail.id,
          playtime: 137.130667,
          description: 'Random description',
          name: 'first video',
          filename:
            'video-pretaa-second-video.mp4-2024-08-05T12:31:53.844Z.mp4',
        },
        {
          adminId: adminDetail.id,
          playtime: 81,
          description: 'Random description',
          name: 'second video',
          filename: 'secondVideo.mp4',
        },
      ],
    });

    console.log('video created successfully', video);
  } catch (error) {
    console.log(error.message);
  }
}

videoKeyword();
prisma.$disconnect();
