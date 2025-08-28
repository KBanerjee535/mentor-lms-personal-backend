import { Field, Int, ObjectType } from '@nestjs/graphql';
import { Course } from '../../courses/entities/courses.entity';
import { TotalCount } from 'src/courses/entities/toalCount.entity';
import { User } from 'src/users/entities/user.entity';
import { Purchases as PurchaseDb } from '@prisma/client';

@ObjectType()
export class Purchase {
  @Field(() => Course)
  course: Course;

  @Field(() => User)
  user: User;

  @Field(() => Date)
  createdAt: PurchaseDb['createdAt'];

  @Field(() => Int)
  amount: PurchaseDb['amount'];
}

@ObjectType()
export class PaginatedPurchase extends TotalCount {
  @Field(() => [Purchase])
  purchases: Purchase[];
}
