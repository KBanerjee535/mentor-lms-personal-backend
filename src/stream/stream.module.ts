import { Logger, Module } from '@nestjs/common';
import { StreamService } from './stream.service';
import { StreamController } from './stream.controller';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  controllers: [StreamController],
  providers: [StreamService, PrismaService, Logger],
})
export class StreamModule { }
