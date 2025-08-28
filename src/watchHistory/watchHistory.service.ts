import { Injectable } from '@nestjs/common';
import { UpdateWatchHistoryInput } from './dto/update-watch-history.input';
import { PrismaService } from '../prisma/prisma.service';
import { UserInputError } from '@nestjs/apollo';
import NotFoundException from '../errors/NotFoundException';
import { ApolloError } from 'apollo-server-express';

@Injectable()
export class WatchHistoryService {
  constructor(private readonly prisma: PrismaService) {}
  async updateWatchHistory(
    ctx: any,
    updateWatchHistoryInput: UpdateWatchHistoryInput,
  ): Promise<boolean> {
    const { videoId, chapterId, courseId, playedTill } =
      updateWatchHistoryInput;

    try {
      const video = await this.prisma.video.findFirst({
        where: {
          id: videoId,
        },
      });

      if (!video) {
        throw new NotFoundException('This video is not found!');
      }

      const chapter = await this.prisma.chapter.findFirst({
        where: {
          id: chapterId,
        },
      });

      if (!chapter) {
        throw new NotFoundException('This chapter is not found!');
      }

      const course = await this.prisma.course.findFirst({
        where: {
          id: courseId,
        },
      });

      if (!course) {
        throw new NotFoundException('This course is not found!');
      }

      const bought = await this.prisma.purchases.findFirst({
        where: {
          userId: ctx.req.user.userId,
          courseId,
        },
      });

      if (!bought) {
        throw new NotFoundException('This course is not bought by this user!');
      }

      const videoTotalPlayTime = await this.prisma.video.findFirst({
        where: {
          id: videoId,
        },
      });

      if (videoTotalPlayTime.playtime < playedTill) {
        throw new UserInputError(
          'Played Time provide exceeds Video total length',
        );
      }

      const completionPercent =
        (playedTill / videoTotalPlayTime.playtime) * 100;

      await this.prisma.watchHistory.upsert({
        where: {
          courseWatchhistoryIdentifier: {
            userId: ctx.req.user.userId,
            videoId,
            courseId,
            chapterId,
          },
        },
        update: {
          ...updateWatchHistoryInput,
          completionPercent,
        },
        create: {
          userId: ctx.req.user.userId,
          ...updateWatchHistoryInput,
          completionPercent,
        },
      });
      return true;
    } catch (error) {
      // Log the error for debugging purposes
      console.error('Error fetching course:', error);

      // Throw an ApolloError with proper error code and message
      if (error instanceof NotFoundException) {
        throw new ApolloError(error.message, 'PURCHASE_COURSE_NOT_FOUND');
      }
      throw new ApolloError(
        error.message || 'Failed to update watch history',
        error.code || 'INTERNAL_SERVER_ERROR',
      );
    }
  }
}
