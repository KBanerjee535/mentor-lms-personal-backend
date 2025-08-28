import { Module } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { NotificationsResolver } from './notifications.resolver';
import { PrismaService } from '../prisma/prisma.service';
import { AccountService } from '../account/account.service';
import { UsersService } from '../users/users.service';
import { LoggerModule } from 'src/logger/app-logger.module';
import { EmailService } from 'src/email/email.service';

@Module({
  imports: [LoggerModule],
  providers: [
    NotificationsResolver,
    NotificationsService,
    PrismaService,
    AccountService,
    UsersService,
    EmailService,
  ],
})
export class NotificationsModule {}
