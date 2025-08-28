import {
  Logger,
  MiddlewareConsumer,
  Module,
  RequestMethod,
} from '@nestjs/common';
import { StripeController } from './stripe.controller';
import { StripeResolver } from './stripe.resolver';
import { StripeService } from './stripe.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { AccountService } from 'src/account/account.service';
import { UsersService } from 'src/users/users.service';
import { EmailService } from 'src/email/email.service';

@Module({
  controllers: [StripeController],
  providers: [
    StripeResolver,
    StripeService,
    PrismaService,
    AccountService,
    UsersService,
    Logger,
    EmailService,
  ],
})
export class StripeModule {}
