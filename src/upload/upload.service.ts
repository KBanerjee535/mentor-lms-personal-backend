import {
  BadRequestException,
  HttpException,
  HttpStatus,
  Injectable,
  NotAcceptableException,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as fs from 'fs';
// import * as fs from 'fs/promises'; // Ensure using fs.promises
import { cwd } from 'process';
import { StreamService } from '../stream/stream.service';
import { Prisma, UserRole } from '@prisma/client';
import * as thumbsupply from 'thumbsupply';
import { createWriteStream } from 'fs';
import { join } from 'path';
import { CreateCourseInput } from '../courses/dto/create-course.input';
import { UploadFileInput } from './dto/upload-file-input.dto';
import { GetUploadedFile } from './dto/get-upload-file.dto';

import * as path from 'path';
import { spawn } from 'child_process';

@Injectable()
export class UploadService {
  constructor(private prisma: PrismaService, private stream: StreamService) {}

  async listVideos(ctx, viewChaptersInput) {
    let { chapterId } = viewChaptersInput;

    try {
      const video: any = await this.prisma.video.findMany({
        where: {
          chapters: {
            some: {
              chapterId,
            },
          },
        },
        include: {
          chapters: true,
        },
        orderBy: {
          updatedAt: 'desc',
        },
      });

      for (const vd of video) {
        try {
          const thumbnail = await thumbsupply.generateThumbnail(
            `public/uploads/${vd.filename}`,
            {
              size: thumbsupply.ThumbSize.LARGE, // or ThumbSize.LARGE
              timestamp: '1%', // or `30` for 30 seconds
              forceCreate: true,
              cacheDir: '~/cache/videos',
              mimetype: 'video/mp4',
            },
          );
          vd.thumbnail = thumbnail;
        } catch (error) {
          vd.thumbnail = 'null';
        }
      }

      return video;
    } catch (error) {
      throw error;
    }
  }

  async listUserVideos(ctx, searchPaginationInput) {
    try {
      const { skip, limit, search } = searchPaginationInput;
      const { userId } = ctx.req.user;
      const take = limit;

      let whereClause: Prisma.VideoWhereInput = {
        user: {
          id: userId,
        },
      };

      if (search) {
        whereClause.OR = [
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
        ];
      }

      const videoLength = await this.prisma.video.findMany({
        where: whereClause,
        orderBy: {
          name: 'asc',
        },
      });

      const video: any = await this.prisma.video.findMany({
        where: whereClause,
        orderBy: {
          updatedAt: 'desc',
        },
        skip,
        take,
      });

      for (const vd of video) {
        try {
          const thumbnail = await thumbsupply.generateThumbnail(
            `public/uploads/${vd.filename}`,
            {
              size: thumbsupply.ThumbSize.LARGE, // or ThumbSize.LARGE
              timestamp: '1%', // or `30` for 30 seconds
              forceCreate: true,
              cacheDir: '~/cache/videos',
              mimetype: 'video/mp4',
            },
          );
          vd.thumbnail = thumbnail;
        } catch (error) {
          vd.thumbnail = 'null';
        }
      }

      return { video, total: videoLength.length };
    } catch (error) {
      throw error;
    }
  }

  async uploadFiles(uploadFileInput: UploadFileInput) {
    const { file } = uploadFileInput;

    let uniqueFilename = null;
    const uniqueString = `${Date.now()}`;
    const { createReadStream, filename, mimetype } = await file;

    if (!mimetype.includes('image')) {
      throw new HttpException('Its not an image!', HttpStatus.BAD_REQUEST);
    }

    uniqueFilename = `${uniqueString}-${filename}`;

    await new Promise(async (resolve) => {
      createReadStream()
        .pipe(
          createWriteStream(
            join(process.cwd(), `./public/uploads/${uniqueFilename}`),
          ),
        )
        .on('finish', () =>
          resolve({
            file: filename,
          }),
        )
        .on('error', () => {
          new HttpException('Could not save image', HttpStatus.BAD_REQUEST);
        });
    });

    let data = {
      file: uniqueFilename,
    };

    try {
      const newFile = await this.prisma.upload.create({
        data,
      });

      return {
        id: newFile.id,
        fileUrl: `${process.env.BACKEND_BASE_URL}/uploads/${newFile.file}`,
      };
    } catch (error) {
      throw new NotAcceptableException("Course couldn't be created", {
        cause: new Error(),
        description: error,
      });
    }
  }

  async listFiles(paginationArgs) {
    let skip = paginationArgs?.skip || 0;
    let take = paginationArgs?.limit || 10;
    try {
      const filesLength = await this.prisma.upload.count();
      const files: any = await this.prisma.upload.findMany({ skip, take });

      if (files.length > 0) {
        files.map((file) => {
          file.fileUrl = `${process.env.BACKEND_BASE_URL}/uploads/${file.file}`;
        });
      }

      return { files, total: filesLength };
    } catch (error) {
      console.log('Error=', error);

      throw new Error(error.message);
    }
  }

  async file(getUploadedFile: GetUploadedFile) {
    const { id } = getUploadedFile;
    try {
      const file: any = await this.prisma.upload.findFirst({
        where: {
          id,
        },
      });

      file.fileUrl = `${process.env.BACKEND_BASE_URL}/uploads/${file.file}`;

      return file;
    } catch (error) {
      console.log('Error=', error);

      throw new Error(error.message);
    }
  }

  async deleteFile(deleteUploadedFile: GetUploadedFile) {
    const { id } = deleteUploadedFile;

    try {
      const fileName = await this.prisma.upload.findFirst({
        select: {
          file: true,
        },
        where: {
          id,
        },
      });

      if (!fileName) {
        throw Error('No file present with this ID!');
      }

      const publicFolderPath = `${process.cwd()}/public/uploads/${
        fileName.file
      }`;

      try {
        fs.promises.unlink(publicFolderPath);

        await this.prisma.upload.delete({
          where: {
            id,
          },
        });
      } catch (error) {
        throw error('Failed to delete File. Please try after some time!');
      }

      return 'File deleted successfully!';
    } catch (error) {
      console.log('Error=', error);
      throw new Error(error.message);
    }
  }

  async convertToHLS(videoPath: string, playlistPath: string) {
    const ffmpegArgs = [
      '-i',
      videoPath,
      '-c:v',
      'libx264',
      '-c:a',
      'aac',
      '-start_number',
      '0',
      '-hls_time',
      '10',
      '-hls_list_size',
      '0',
      '-f',
      'hls',
      '-loglevel',
      'debug',
      playlistPath,
    ];

    // Create the cpulimit command to restrict CPU usage
    const cpulimitArgs = [
      '-l',
      '30', // Limit CPU usage to 30%
      '--',
      'ffmpeg', // The command to be run
      ...ffmpegArgs, // Add ffmpeg args
    ];

    // Spawn the cpulimit process
    const cpulimit = spawn('cpulimit', cpulimitArgs);

    // Capture stderr output
    let stderrLog = '';
    cpulimit.stderr.on('data', (data) => {
      stderrLog += data.toString();
    });

    // Handle process completion
    cpulimit.on('close', (code) => {
      if (code === 0) {
        console.log('ffmpeg process completed successfully!');
        console.log('Video conversion completed successfully!');
      } else {
        console.error('FFmpeg process failed:', stderrLog);
      }
      // Step 6: Remove the original video file
      fs.promises.unlink(videoPath);
    });

    // Handle any errors
    cpulimit.on('error', (err) => {
      console.error('Error starting cpulimit process:', err);
    });
  }

  async uploadVideo(ctx, file, uploadVideoInput) {
    const publicFolderPath = path.join(cwd(), 'public', 'uploads');
    const user = ctx.req.user;

    try {
      // Step 1: Generate unique filename
      const filename = `${new Date().toISOString()}-video-${file.originalname}`;
      const videoPath = path.join(publicFolderPath, filename);

      // Step 2: Write file to disk
      await fs.promises.writeFile(videoPath, file.buffer);
      console.log('Buffer has been written to file successfully');

      // Step 3: Get video duration
      const duration = await this.stream.getVideoDuration(videoPath);

      // Step 4: Store video metadata in the database
      await this.prisma.video.create({
        data: {
          filename,
          playlist: `hls-videos/${filename}/output.m3u8`,
          playtime: duration,
          user: { connect: { id: user.userId } },
          ...uploadVideoInput,
        },
      });

      // Step 5: Prepare for HLS conversion
      const outputDir = path.join(publicFolderPath, 'hls-videos', filename);
      await fs.promises.mkdir(outputDir, { recursive: true });
      const playlistPath = path.join(outputDir, 'output.m3u8');

      try {
        console.log('Startng video conversion...');
        await this.convertToHLS(videoPath, playlistPath);
      } catch (error) {
        console.error('FFmpeg error:', error);
      }
    } catch (err) {
      console.error('Upload error:', err);
      throw new BadRequestException('Error uploading video');
    }
  }
}
