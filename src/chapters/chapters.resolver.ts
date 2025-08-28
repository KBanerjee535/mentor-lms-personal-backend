import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import { ChaptersService } from './chapters.service';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { PermissionsGuardOR } from '../auth/guards/permissions-or.guard';
import { UserRole } from '@prisma/client';
import { Roles } from '../auth/decorators/roles.decorator';
import { PrivilegesList } from '../privileges/user-privileges';
import { CreateChapterInput } from '../chapters/dto/create-chapter.input';
import { Permissions } from '../auth/decorators/permissions.decorator';
import { ListChaptersInput } from './dto/list-chapters.input';
import { Chapter, PaginatedChapter } from './entities/chapter.entity';
import { ViewChapterInput } from './dto/view-chapter.input';
import { UpdateChapterInput } from './dto/update-chapter.input';
import { SearchPaginationArgs } from '../types/inputtypes/search-pagination.input';
import { UniqueIdentifierInput } from '../types/inputtypes/unique-id.input';

@Resolver('Chapter')
export class ChaptersResolver {
  constructor(private readonly chaptersService: ChaptersService) {}

  @Mutation(() => Boolean)
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuardOR)
  @Roles(UserRole.ADMIN)
  @Permissions([PrivilegesList.COURSE_MANAGEMENT.CAPABILITIES.CREATE])
  createChapter(
    @Context() ctx,
    @Args('createChapterInput') createChapterInput: CreateChapterInput,
  ) {
    return this.chaptersService.createChapter(ctx, createChapterInput);
  }

  @Query(() => PaginatedChapter)
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuardOR)
  @Roles(UserRole.ADMIN, UserRole.ENDUSER)
  @Permissions([PrivilegesList.COURSE_MANAGEMENT.CAPABILITIES.VIEW])
  listChapters(
    @Context() ctx,
    @Args('listChaptersInput') listChaptersInput: ListChaptersInput,
    @Args('searchPaginationArgs') searchPaginationArgs: SearchPaginationArgs,
  ) {
    return this.chaptersService.listChapters(
      ctx,
      listChaptersInput,
      searchPaginationArgs,
    );
  }

  @Query(() => Chapter)
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuardOR)
  @Roles(UserRole.ADMIN, UserRole.ENDUSER)
  @Permissions([PrivilegesList.COURSE_MANAGEMENT.CAPABILITIES.VIEW])
  viewChapter(
    @Context() ctx,
    @Args('viewChapterInput') viewChapterInput: UniqueIdentifierInput,
  ) {
    return this.chaptersService.viewChapter(ctx, viewChapterInput);
  }

  @Mutation(() => Chapter)
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuardOR)
  @Roles(UserRole.ADMIN)
  @Permissions([PrivilegesList.COURSE_MANAGEMENT.CAPABILITIES.EDIT])
  updateChapter(
    @Context() ctx,
    @Args('uniqueIdentifierInput') uniqueIdentifierInput: UniqueIdentifierInput,
    @Args('data') data: UpdateChapterInput,
  ) {
    return this.chaptersService.updateChapter(ctx, uniqueIdentifierInput, data);
  }

  @Mutation(() => Boolean)
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuardOR)
  @Roles(UserRole.ADMIN)
  @Permissions([PrivilegesList.COURSE_MANAGEMENT.CAPABILITIES.EDIT])
  deleteChapter(
    @Context() ctx,
    @Args('deleteChapterInput') deleteChapterInput: UniqueIdentifierInput,
  ): Promise<boolean> {
    return this.chaptersService.deleteChapter(ctx, deleteChapterInput);
  }
}
