import { Module } from '@nestjs/common';
import { CoursesService } from './courses.service';
import { CoursesResolver } from './courses.resolver';
import { PrismaService } from '../prisma/prisma.service';
import { AccountService } from '../account/account.service';
import { UsersService } from '../users/users.service';
import { LoggerModule } from 'src/logger/app-logger.module';
import { EmailService } from 'src/email/email.service';

@Module({
  imports: [LoggerModule],
  providers: [
    CoursesResolver,
    CoursesService,
    PrismaService,
    AccountService,
    UsersService,
    EmailService,
  ],
})
export class CoursesModule {}
