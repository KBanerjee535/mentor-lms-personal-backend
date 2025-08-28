import { Args, Context, Mutation, Resolver, Query } from '@nestjs/graphql';
import { UserRole } from '@prisma/client';
import { UseGuards } from '@nestjs/common';
import { KeywordsService } from './keywords.service';
import { RolesGuard } from '../auth/guards/roles.guard';
import { PermissionsGuardOR } from '../auth/guards/permissions-or.guard';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { PrivilegesList } from '../privileges/user-privileges';
import { Permissions } from '../auth/decorators/permissions.decorator';
import { CreateKeywordInput } from './dto/create-keyword.input';
import { KeywordResponse } from './dto/create-keyword.response';
import { Keyword, PaginatedKeyword } from './entities/keywords.entity';
import { SearchPaginationArgs } from '../types/inputtypes/search-pagination.input';
import { UpdateKeywordInput } from './dto/update-keyword.input';
import { UniqueIdentifierInput } from '../types/inputtypes/unique-id.input';

@Resolver('Keyword')
export class KeywordsResolver {
  constructor(private readonly keywordsService: KeywordsService) {}

  @Mutation(() => KeywordResponse)
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuardOR)
  @Roles(UserRole.ADMIN)
  @Permissions([PrivilegesList.KEYWORD_MANAGEMENT.CAPABILITIES.CREATE])
  createKeyword(
    @Context() ctx,
    @Args('createKeywordInput') createKeywordInput: CreateKeywordInput,
  ) {
    return this.keywordsService.createKeyword(ctx, createKeywordInput);
  }

  @Query(() => PaginatedKeyword)
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuardOR)
  @Roles(UserRole.SUPERADMIN, UserRole.ADMIN, UserRole.ENDUSER)
  @Permissions([PrivilegesList.KEYWORD_MANAGEMENT.CAPABILITIES.VIEW])
  listKeywords(
    @Context() ctx,
    @Args('searchPaginationInputs')
    searchPaginationInputs: SearchPaginationArgs,
  ) {
    return this.keywordsService.listKeywords(ctx, searchPaginationInputs);
  }

  @Query(() => Keyword)
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuardOR)
  @Roles(UserRole.SUPERADMIN, UserRole.ADMIN, UserRole.ENDUSER)
  @Permissions([PrivilegesList.KEYWORD_MANAGEMENT.CAPABILITIES.VIEW])
  viewKeyword(
    @Context() ctx,
    @Args('keywordIdentifierInput')
    keywordIdentifierInput: UniqueIdentifierInput,
  ) {
    return this.keywordsService.viewKeyword(ctx, keywordIdentifierInput);
  }

  @Mutation(() => Boolean)
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuardOR)
  @Roles(UserRole.ADMIN)
  @Permissions([PrivilegesList.KEYWORD_MANAGEMENT.CAPABILITIES.EDIT])
  updateKeyword(
    @Context() ctx,
    @Args('keywordIdentifierInput')
    keywordIdentifierInput: UniqueIdentifierInput,
    @Args('data') data: UpdateKeywordInput,
  ): Promise<boolean> {
    return this.keywordsService.updateKeyword(
      ctx,
      keywordIdentifierInput,
      data,
    );
  }

  @Mutation(() => Boolean)
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuardOR)
  @Roles(UserRole.ADMIN)
  @Permissions([PrivilegesList.KEYWORD_MANAGEMENT.CAPABILITIES.DELETE])
  deleteKeyword(
    @Context() ctx,
    @Args('keywordIdentifierInput')
    keywordIdentifierInput: UniqueIdentifierInput,
  ): Promise<boolean> {
    const loggedInUser = ctx.req.user.userId;
    return this.keywordsService.deleteKeyword(
      loggedInUser,
      keywordIdentifierInput,
    );
  }
}
