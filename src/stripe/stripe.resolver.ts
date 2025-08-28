import {
  Args,
  Context,
  Field,
  Mutation,
  ObjectType,
  Query,
  Resolver,
} from '@nestjs/graphql';
import { UserRole } from '@prisma/client';
import { UseGuards } from '@nestjs/common';
import { StripeService } from './stripe.service';
import { StripeInputArgs } from './dto/stripe-input';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { StripeResponse } from './dto/stripe-response';
import { PaginatedPurchase } from './entities/purchase.entity';
import { PaginationArgs } from 'src/types/inputtypes/pagination.input';

@Resolver()
export class StripeResolver {
  constructor(private readonly stripeService: StripeService) {}

  @Mutation(() => StripeResponse)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ENDUSER)
  stripePayment(
    @Context() ctx,
    @Args('stripeInputArgs') stripeInputArgs: StripeInputArgs,
  ) {
    return this.stripeService.stripePayment(ctx, stripeInputArgs);
  }
  @Query(() => PaginatedPurchase)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ENDUSER)
  purchaseHistoryList(
    @Context() ctx,
    @Args('paginationArgs', { nullable: true })
    paginationArgs: PaginationArgs,
  ) {
    const loggedInUser = ctx.req.user;
    return this.stripeService.purchaseHistoryList(loggedInUser, paginationArgs);
  }
}
