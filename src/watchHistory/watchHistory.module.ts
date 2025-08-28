import { Module } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { WatchHistoryResolver } from './watchHistory.resolver';
import { WatchHistoryService } from './watchHistory.service';

@Module({
  imports: [],
  providers: [WatchHistoryResolver, WatchHistoryService, PrismaService],
  exports: [WatchHistoryService, PrismaService],
})
export class WatchHistoryModule {}
