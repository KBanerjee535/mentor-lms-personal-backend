import { Module } from '@nestjs/common';
import { UploadService } from './upload.service';
import { UploadController } from './upload.controller';
import { VideosResolver } from './upload.resolver';
import { StreamService } from '../stream/stream.service';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  controllers: [UploadController],
  providers: [UploadService, StreamService, VideosResolver, PrismaService],
})
export class UploadModule { }
