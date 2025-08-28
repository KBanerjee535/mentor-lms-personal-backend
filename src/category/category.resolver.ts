import { Args, Mutation, Resolver, Query, Context } from '@nestjs/graphql';
import { CategoryService } from './category.service';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { UserRole } from '@prisma/client';
import { PrivilegesList } from '../privileges/user-privileges';
import { PermissionsGuardOR } from '../auth/guards/permissions-or.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Permissions } from '../auth/decorators/permissions.decorator';
import { Category, PaginatedCategory } from './entities/category.entity';
import { UpdateCategoryInput } from './dto/update-category.input';
import { SearchPaginationArgs } from '../types/inputtypes/search-pagination.input';
import { UniqueIdentifierInput } from '../types/inputtypes/unique-id.input';

@Resolver()
export class CategoryResolver {
  constructor(public readonly categoryService: CategoryService) {}

  @Mutation(() => Category)
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuardOR)
  @Roles(UserRole.SUPERADMIN)
  @Permissions([PrivilegesList.CATEGORY_MANAGEMENT.CAPABILITIES.CREATE])
  createCategory(@Args('name') name: string): Promise<Category> {
    return this.categoryService.createCategory(name);
  }

  @Mutation(() => Category)
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuardOR)
  @Roles(UserRole.SUPERADMIN)
  @Permissions([PrivilegesList.CATEGORY_MANAGEMENT.CAPABILITIES.EDIT])
  updateCategory(
    @Args('uniqueIdentifierInput') uniqueIdentifierInput: UniqueIdentifierInput,
    @Args('data') data: UpdateCategoryInput,
  ): Promise<Category> {
    return this.categoryService.updateCategory(uniqueIdentifierInput, data);
  }

  @Mutation(() => Category)
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuardOR)
  @Roles(UserRole.SUPERADMIN)
  @Permissions([PrivilegesList.CATEGORY_MANAGEMENT.CAPABILITIES.DELETE])
  deleteCategory(
    @Args('uniqueIdentifierInput') uniqueIdentifierInput: UniqueIdentifierInput,
  ): Promise<Category> {
    return this.categoryService.deleteCategory(uniqueIdentifierInput);
  }

  @Query(() => Category)
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuardOR)
  @Roles(UserRole.SUPERADMIN, UserRole.ADMIN, UserRole.ENDUSER)
  @Permissions([PrivilegesList.CATEGORY_MANAGEMENT.CAPABILITIES.VIEW])
  viewCategory(
    @Args('uniqueIdentifierInput') uniqueIdentifierInput: UniqueIdentifierInput,
  ): Promise<Category> {
    return this.categoryService.viewCategory(uniqueIdentifierInput);
  }

  @Query(() => PaginatedCategory)
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuardOR)
  @Roles(UserRole.SUPERADMIN, UserRole.ADMIN, UserRole.ENDUSER)
  @Permissions([PrivilegesList.CATEGORY_MANAGEMENT.CAPABILITIES.VIEW])
  listCategories(
    @Context() ctx,
    @Args('searchPaginationInputs')
    searchPaginationInputs: SearchPaginationArgs,
  ) {
    return this.categoryService.listCategory(ctx, searchPaginationInputs);
  }
}
