import {
  Injectable,
  HttpStatus,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { statSync, createReadStream } from 'fs';
import { cwd } from 'node:process';
import { PrismaService } from '../prisma/prisma.service';
import NotFoundException from '../errors/NotFoundException';
import { UserRole } from '@prisma/client';

import { getVideoDurationInSeconds } from 'get-video-duration';
import * as fs from 'fs';

@Injectable()
export class StreamService {
  constructor(private prisma: PrismaService) {}

  async streamVideo(user, headers, res, videoId: string) {
    try {
      switch (user.role.userType) {
        case UserRole.ADMIN: {
          const videoDetail = await this.prisma.video.findFirst({
            where: {
              adminId: user.userId,
              id: videoId,
            },
          });

          if (!videoDetail) {
            throw new UnauthorizedException('NOT_AUTHORIZED');
          }
          break;
        }
        case UserRole.ENDUSER: {
          const videoChapter = await this.prisma.chapter.findMany({
            where: {
              videos: {
                some: {
                  video: {
                    id: videoId,
                  },
                },
              },
            },
            select: {
              courseId: true,
            },
          });

          const purchasedCourse = await this.prisma.purchases.findMany({
            where: {
              courseId: {
                in: videoChapter.map((course) => course.courseId),
              },
              userId: user.userId,
            },
          });

          if (!purchasedCourse.length) {
            throw new UnauthorizedException('NOT_AUTHORIZED');
          }
          break;
        }
      }

      const range = headers.range;
      if (!range) {
        throw new InternalServerErrorException('Range not specified');
      }

      // Retrieve video details from the database (remains the same)
      const video = await this.prisma.video.findFirst({
        where: { id: videoId },
        select: { filename: true },
      });

      if (!video) {
        throw new NotFoundException('Video not found');
      }

      const videoPath = `${cwd()}/public/uploads/${video.filename}`;

      const { size } = statSync(videoPath);
      const videoRange = headers.range;
      if (videoRange) {
        const parts = videoRange.replace(/bytes=/, '').split('-');
        const start = parseInt(parts[0], 10);
        const end = parts[1] ? parseInt(parts[1], 10) : size - 1;
        const chunksize = end - start + 1;
        const readStreamfile = createReadStream(videoPath, {
          start,
          end,
          highWaterMark: 64 * 1024, // Increase buffer size for performance
        });

        const head = {
          'Content-Range': `bytes ${start}-${end}/${size}`,
          'Content-Ranges': 'bytes',
          'Content-Length': chunksize,
          'Content-Type': 'video/mp4',
        };
        res.writeHead(HttpStatus.PARTIAL_CONTENT, head); //206

        readStreamfile.pipe(res);
      } else {
        const head = {
          'Content-Length': size,
          'Content-Type': 'video/mp4',
        };
        res.writeHead(HttpStatus.OK, head); //200
        createReadStream(videoPath).pipe(res);
      }
    } catch (error) {
      throw new InternalServerErrorException('Failed to fetch the video');
    }
  }

  async findVideoPath(user, id) {
    try {
      switch (user.role.userType) {
        case UserRole.ADMIN: {
          const videoDetail = await this.prisma.video.findFirst({
            where: {
              adminId: user.userId,
              id,
            },
          });

          if (!videoDetail) {
            throw new UnauthorizedException('NOT_AUTHORIZED');
          }
          break;
        }
        case UserRole.ENDUSER: {
          const videoChapter = await this.prisma.chapter.findMany({
            where: {
              videos: {
                some: {
                  video: {
                    id,
                  },
                },
              },
            },
            select: {
              courseId: true,
            },
          });

          const purchasedCourse = await this.prisma.purchases.findMany({
            where: {
              courseId: {
                in: videoChapter.map((course) => course.courseId),
              },
              userId: user.userId,
            },
          });

          if (!purchasedCourse.length) {
            throw new UnauthorizedException('NOT_AUTHORIZED');
          }
          break;
        }
      }

      const video = await this.prisma.video.findUnique({ where: { id } });
      if (!video) throw new Error('Video not found!');

      return video;
    } catch (error) {
      console.log('Error=', error);
      throw error;
    }
  }

  async getVideoDuration(filePath: string): Promise<number> {
    if (!fs.existsSync(filePath)) {
      throw new Error(`File does not exist at path: ${filePath}`);
    }

    try {
      const duration = await getVideoDurationInSeconds(filePath);
      return duration;
    } catch (err) {
      throw new Error(`Error retrieving video duration: ${err.message}`);
    }
  }
}
