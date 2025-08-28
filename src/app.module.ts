import { join } from 'path';
import * as dotenv from 'dotenv';
import { MiddlewareConsumer, Module, RequestMethod } from '@nestjs/common';
import { APP_GUARD, APP_INTERCEPTOR, RouterModule } from '@nestjs/core';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import {
  GraphqlInterceptor,
  SentryModule,
} from '@travelerdev/nestjs-sentry-graphql';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { AccountModule } from './account/account.module';
import { LoggerModule } from './logger/app-logger.module';
import throttle from './config/throttle.config';
import { EmailModule } from './email/email.module';
import { UploadModule } from './upload/upload.module';
import { UploadController } from './upload/upload.controller';
import { UploadService } from './upload/upload.service';
import { StreamModule } from './stream/stream.module';
import { ServeStaticModule } from '@nestjs/serve-static';
import { CoursesModule } from './courses/courses.module';
import { CategoryResolver } from './category/category.resolver';
import { CategoryService } from './category/category.service';
import { StreamService } from './stream/stream.service';
import { WishlistModule } from './wishlist/wishlist.module';
import { KeywordsModule } from './keywords/keywords.module';
import { ChaptersModule } from './chapters/chapters.module';
import { WatchHistoryModule } from './watchHistory/watchHistory.module';
import { StripeModule } from './stripe/stripe.module';
import { NotificationsModule } from './notifications/notifications.module';

const env = `${(process.env.NODE_ENV || 'development').toLowerCase()}`;

dotenv.config({ path: join(process.cwd(), `.env.${env}`) });
@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: join(process.cwd(), `.env.${env}`),
      isGlobal: true,
      load: [throttle],
    }),
    ServeStaticModule.forRoot({
      rootPath: join('public'),
      serveRoot: '/',
    }),
    GraphQLModule.forRoot({
      driver: ApolloDriver,
      autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
      formatError: (error) => {
        const graphQLFormattedError = {
          message:
            error.extensions?.exception?.response?.message || error.message,
          code: error.extensions?.code || 'SERVER_ERROR',
          status: error.extensions?.status || error.status,
        };
        return graphQLFormattedError;
      },
      sortSchema: true,
      csrfPrevention: false, // Enables CSRF protection
      cache: 'bounded',
      uploads: false, // Disable built-in upload handling
    }),
    UsersModule,
    AuthModule,
    AccountModule,
    LoggerModule,
    ThrottlerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => [
        {
          ttl: config.get('throttle.TTL'),
          limit: config.get('throttle.LIMIT'),
        },
      ],
    }),
    SentryModule.forRoot({
      dsn: process.env.SENTRY_DSN,
      debug: true,
      environment: process.env.APP_ENV,
      logLevels: ['debug'],
    }),
    EmailModule,
    RouterModule.register([
      {
        path: 'upload',
        module: UploadModule,
      },
    ]),
    StreamModule,
    CoursesModule,
    WishlistModule,
    KeywordsModule,
    ChaptersModule,
    UploadModule,
    WatchHistoryModule,
    StripeModule,
    NotificationsModule,
  ],
  controllers: [UploadController],
  providers: [
    {
      provide: APP_INTERCEPTOR,
      useFactory: () => new GraphqlInterceptor(),
    },
    UploadService,
    CategoryResolver,
    CategoryService,
    StreamService,
  ],
})
export class AppModule {}
