import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersResolver } from './users.resolver';
import { PrismaService } from '../prisma/prisma.service';
import { LoggerModule } from '../logger/app-logger.module';
import { EmailModule } from '../email/email.module';

@Module({
  imports: [LoggerModule, EmailModule],
  providers: [UsersResolver, UsersService, PrismaService],
  exports: [UsersService, PrismaService],
})
export class UsersModule {}
