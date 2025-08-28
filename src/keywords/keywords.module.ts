import { Module } from '@nestjs/common';
import { KeywordsService } from './keywords.service';
import { KeywordsResolver } from './keywords.resolver';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  providers: [KeywordsResolver, KeywordsService, PrismaService],
})
export class KeywordsModule { }
