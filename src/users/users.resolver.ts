import { Resolver, Query, Mutation, Args, ID } from '@nestjs/graphql';
import { UsersService } from './users.service';
import { CreateUserInput } from './dto/create-user.input';
import { RolesGuard } from '../auth/guards/roles.guard';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { PaginatedUser, User } from './entities/user.entity';
import { UpdateUserInput } from './dto/update-user.input';
import { Role, UserRole } from '@prisma/client';
import { SearchPaginationArgs } from '../types/inputtypes/search-pagination.input';
import { CreateAdminInput } from './dto/create-admin.input';
import { SuccessResponse } from './entities/success-response';

@Resolver(() => User)
export class UsersResolver {
  constructor(private readonly usersService: UsersService) {}

  @Query(() => PaginatedUser, { name: 'users', nullable: true })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPERADMIN)
  findAll(
    @Args('searchPaginateInput') searchPaginateInput: SearchPaginationArgs,
  ) {
    return this.usersService.findAll(searchPaginateInput);
  }

  @Query(() => User, { name: 'user' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPERADMIN)
  findOne(
    @Args('email') email: string,
  ): Promise<User & { role: Partial<Role> }> {
    return this.usersService.findOne(email);
  }

  @Mutation(() => SuccessResponse, { name: 'inviteAdmin' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPERADMIN)
  async inviteAdmin(
    @Args({ name: 'inviteAdminInput', type: () => [String] })
    inviteAdminInput: String[],
  ) {
    try {
      return await this.usersService.inviteAdmin(inviteAdminInput);
    } catch (error) {
      throw new Error(error);
    }
  }

  @Mutation(() => SuccessResponse)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPERADMIN)
  async toggleUser(
    @Args({ name: 'toggleUserInput', type: () => [ID] })
    toggleUserInput: String[],
  ) {
    try {
      return await this.usersService.toggleUser(toggleUserInput);
    } catch (error) {
      throw new Error(error);
    }
  }
}
