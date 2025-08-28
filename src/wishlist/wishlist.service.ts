import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { Wishlist } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { Course } from '../courses/entities/courses.entity';
import NotFoundException from '../errors/NotFoundException';
import GenericException from '../errors/GenericException';

@Injectable()
export class WishlistService {
  constructor(private prisma: PrismaService) {}

  async toggleWishlist(ctx, toggleWishlistInput): Promise<boolean> {
    const { userId } = ctx.req.user;
    const { courseId } = toggleWishlistInput;
    let wishlistEntry: Partial<Wishlist>;
    let returnFlag: boolean = true;
    try {
      wishlistEntry = await this.prisma.wishlist.findFirst({
        where: {
          userId: userId,
          courseId: courseId,
        },
        select: {
          id: true,
        },
      });
    } catch (error) {
      throw new InternalServerErrorException("Couldn't find wishlist entry");
    }

    if (!wishlistEntry) {
      returnFlag = true;
      await this.prisma.wishlist.create({
        data: {
          userId: userId,
          courseId: courseId,
        },
      });
    } else {
      returnFlag = false;
      await this.prisma.wishlist.delete({
        where: {
          id: wishlistEntry.id,
        },
      });
    }
    return returnFlag;
  }

  async wishList(ctx, searchPaginationInputs) {
    const { skip, limit: take, search } = searchPaginationInputs;
    let pagination = {};
    if (take) pagination = { skip, take };
    try {
      const wishlistCourseLength = await this.prisma.course.count({
        where: {
          AND: [
            {
              wishlistedBy: {
                some: {
                  userId: ctx.req.user.userId,
                },
              },
            },
            {
              OR: [
                {
                  name: {
                    contains: search,
                    mode: 'insensitive',
                  },
                },
                {
                  description: {
                    contains: search,
                    mode: 'insensitive',
                  },
                },
              ],
            },
          ],
        },
      });
      const wishlistCourse = await this.prisma.course.findMany({
        where: {
          AND: [
            {
              wishlistedBy: {
                some: {
                  userId: ctx.req.user.userId,
                },
              },
            },
            {
              OR: [
                {
                  name: {
                    contains: search,
                    mode: 'insensitive',
                  },
                },
                {
                  description: {
                    contains: search,
                    mode: 'insensitive',
                  },
                },
              ],
            },
          ],
        },
        include: {
          categories: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
          creator: true,
          keywords: true,
          chapters: {
            include: {
              videos: {
                include: {
                  video: {
                    include: {
                      watchHistory: true,
                    },
                  },
                },
              },
            },
          },
          upload: true,
        },
        orderBy: {
          updatedAt: 'desc',
        },
        ...pagination,
      });

      wishlistCourse.map((course: any) => {
        course.price = course.price / 100;
        course.thumbnail = {
          id: course?.upload?.id || null,
          file: course?.upload?.file || null,
          createdAt: course?.upload?.createdAt || null,
          updatedAt: course?.upload?.updatedAt || null,
          fileUrl: course?.upload?.file
            ? `${process.env.BACKEND_BASE_URL}/uploads/${course?.upload?.file}`
            : null,
        };
      });

      return { courses: wishlistCourse, total: wishlistCourseLength };
    } catch (error) {
      throw new GenericException({
        ...error,
        customMessage: 'Failed to fetch wishlisted course',
      });
    }
  }
}
