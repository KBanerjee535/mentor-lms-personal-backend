import { Module } from '@nestjs/common';
import { ChaptersService } from './chapters.service';
import { ChaptersResolver } from './chapters.resolver';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  providers: [ChaptersResolver, ChaptersService, PrismaService],
})
export class ChaptersModule { }
