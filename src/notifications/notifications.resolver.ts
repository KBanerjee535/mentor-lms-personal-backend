import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import { UserRole } from '@prisma/client';
import { UseGuards } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import {
  Notifications,
  PaginatedNotifications,
} from './entities/notifications.entity';
import { PaginationArgs } from 'src/types/inputtypes/pagination.input';
import { UUID } from 'crypto';

@Resolver()
export class NotificationsResolver {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Query(() => PaginatedNotifications)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ENDUSER)
  listNotifications(
    @Context() ctx,
    @Args('paginationArgs', { nullable: true })
    paginationArgs: PaginationArgs,
  ) {
    return this.notificationsService.listNotifications(ctx, paginationArgs);
  }

  @Mutation(() => String)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ENDUSER)
  toggleNotifications(
    @Context() ctx,
    @Args('notificationId') notificationId: UUID,
  ) {
    return this.notificationsService.toggleNotifications(ctx, notificationId);
  }
}
