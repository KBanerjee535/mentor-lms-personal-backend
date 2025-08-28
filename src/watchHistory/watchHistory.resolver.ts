import { Args, Context, Mutation, Resolver } from '@nestjs/graphql';
import { WatchHistoryService } from './watchHistory.service';
import { UpdateWatchHistoryInput } from './dto/update-watch-history.input';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { PermissionsGuardOR } from '../auth/guards/permissions-or.guard';
import { PrivilegesList } from '../privileges/user-privileges';
import { Permissions } from '../auth/decorators/permissions.decorator';
import Role from '../enums/roles.enum';
import { Roles } from '../auth/decorators/roles.decorator';

@Resolver()
export class WatchHistoryResolver {
  constructor(private readonly watchHistoryService: WatchHistoryService) {}

  @Mutation(() => Boolean)
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuardOR)
  @Roles(Role.ENDUSER)
  @Permissions([
    PrivilegesList.WATCH_HISTORY_MANAGEMENT.CAPABILITIES.EDIT,
    PrivilegesList.COURSE_MANAGEMENT.CAPABILITIES.EDIT,
  ])
  updateWatchHistory(
    @Context() ctx: any,
    @Args('updateWatchHistoryInput')
    updateWatchHistoryInput: UpdateWatchHistoryInput,
  ): Promise<boolean> {
    return this.watchHistoryService.updateWatchHistory(
      ctx,
      updateWatchHistoryInput,
    );
  }
}
