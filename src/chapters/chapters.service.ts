import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import NotFoundException from '../errors/NotFoundException';
import GenericException from '../errors/GenericException';
import { ForbiddenError } from '@nestjs/apollo';
import { ApolloError } from 'apollo-server-express';

@Injectable()
export class ChaptersService {
  constructor(private readonly prisma: PrismaService) {}

  async createChapter(ctx, createChapterInput) {
    const { title, description, courseId } = createChapterInput;
    try {
      const course = await this.prisma.course.findUnique({
        where: {
          id: courseId,
          creatorId: ctx.req.user.userId,
        },
      });

      if (course) {
        await this.prisma.chapter.create({
          data: {
            courseId: course.id,
            title: title,
            description: description,
          },
        });
      }
      return true;
    } catch (error) {
      throw new InternalServerErrorException('Failed to create the chapter');
    }
  }

  async listChapters(ctx, listChaptersInput, searchPaginationArgs) {
    const { courseId } = listChaptersInput;
    const { limit: take, skip, search = '' } = searchPaginationArgs;
    try {
      const course = await this.prisma.course.findFirst({
        where: {
          id: courseId,
        },
      });

      if (!course) {
        throw new ApolloError('No course present with this ID.', 'NOT_FOUND');
      }

      const chaptersLength = await this.prisma.chapter.findMany({
        where: {
          courseId: courseId,
          title: {
            contains: search,
            mode: 'insensitive',
          },
          description: {
            contains: search,
            mode: 'insensitive',
          },
        },
      });

      const chapters = await this.prisma.chapter.findMany({
        where: {
          courseId: courseId,
          title: {
            contains: search,
            mode: 'insensitive',
          },
          description: {
            contains: search,
            mode: 'insensitive',
          },
        },
        include: {
          videos: true,
        },
        take,
        skip,
      });

      return { chapters, total: chaptersLength.length };
    } catch (error) {
      throw new ApolloError(error.message, error.extensions.code);
    }
  }

  async viewChapter(ctx, viewChapterInput) {
    const { id } = viewChapterInput;
    try {
      const chapter: any = await this.prisma.chapter.findUnique({
        where: {
          id: id,
        },
        include: {
          videos: {
            include: {
              video: true,
            },
          },
        },
      });

      if (!chapter) {
        throw new NotFoundException('Chapter not found');
      }

      // Additional check to ensure no video has a null id
      if (chapter.videos.length > 0) {
        const vidArr = chapter.videos.map((vid) => {
          return vid.video;
        });
        chapter.videos = vidArr;
      }

      return chapter;
    } catch (error) {
      throw new GenericException({
        ...error,
        customMessage: 'Failed to fetch chapters',
      });
    }
  }

  async updateChapter(ctx, uniqueIdentifierInput, updateChapterInput) {
    const { id } = uniqueIdentifierInput;
    const { title, description, videos } = updateChapterInput;
    try {
      const chapter = await this.prisma.chapter.update({
        where: {
          id: id,
        },
        data: {
          title,
          description,
          videos: {
            deleteMany: {},
            create: videos.map((id, order) => ({
              video: { connect: { id } },
              order,
              assignedBy: ctx.req.user.userId,
              assignedAt: new Date(),
            })),
          },
        },
      });
      if (!chapter) {
        throw new NotFoundException('Chapter not found');
      }

      return chapter;
    } catch (error) {
      throw new GenericException({
        ...error,
        customMessage: 'Failed to update chapters',
      });
    }
  }

  async deleteChapter(ctx, deleteIDInput): Promise<boolean> {
    const { id } = deleteIDInput;
    let chapter;
    try {
      chapter = await this.prisma.chapter.findUnique({
        where: {
          id: id,
        },
        select: {
          id: true,
          course: {
            select: {
              creator: {
                select: {
                  id: true,
                },
              },
            },
          },
        },
      });
    } catch (error) {
      throw new InternalServerErrorException('Failed to fetch chapters');
    }

    if (chapter && chapter.course.creator.id !== ctx.req.user.userId)
      throw new ForbiddenError("You can't delete this chapter");
    else if (!chapter) {
      throw new NotFoundException('Chapter not found');
    } else {
      await this.prisma.chapter.delete({
        where: {
          id: id,
        },
      });
    }
    return true;
  }
}
