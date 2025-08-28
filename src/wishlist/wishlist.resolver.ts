import { Args, Context, Mutation, Resolver, Query } from '@nestjs/graphql';
import { WishlistService } from './wishlist.service';
import { UseGuards } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { PrivilegesList } from '../privileges/user-privileges';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { PermissionsGuardOR } from '../auth/guards/permissions-or.guard';
import { Permissions } from '../auth/decorators/permissions.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { Course } from '../courses/entities/courses.entity';
import { ToggleWishlistInput } from './dto/add-wishlist.input';
import { SearchPaginationArgs } from 'src/types/inputtypes/search-pagination.input';
import { PaginatedCourse } from '../courses/dto/courseList-response';

@Resolver('Wishlist')
export class WishlistResolver {
  constructor(private readonly wishlistService: WishlistService) {}

  @Mutation(() => Boolean)
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuardOR)
  @Roles(UserRole.ENDUSER)
  @Permissions([PrivilegesList.WISHLIST.CAPABILITIES.EDIT])
  toggleWishlist(
    @Context() ctx: any,
    @Args('toggleWishlistInput') toggleWishlistInput: ToggleWishlistInput,
  ): Promise<boolean> {
    return this.wishlistService.toggleWishlist(ctx, toggleWishlistInput);
  }

  @Query(() => PaginatedCourse)
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuardOR)
  @Roles(UserRole.ENDUSER)
  @Permissions([PrivilegesList.WISHLIST.CAPABILITIES.VIEW])
  wishList(
    @Context() ctx,
    @Args('searchPaginationInputs')
    searchPaginationInputs: SearchPaginationArgs,
  ) {
    return this.wishlistService.wishList(ctx, searchPaginationInputs);
  }
}
