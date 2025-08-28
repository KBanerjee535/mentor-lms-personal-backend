import { Field, ObjectType } from '@nestjs/graphql';
import { Category as CategoryDb } from '@prisma/client';
import { TotalCount } from 'src/courses/entities/toalCount.entity';

@ObjectType()
export class Category {
  @Field(() => String)
  id: CategoryDb['id'];

  @Field(() => String)
  name: CategoryDb['name'];

  @Field(() => String)
  slug: CategoryDb['slug'];
}

@ObjectType()
export class PaginatedCategory extends TotalCount {
  @Field(() => [Category])
  categories: Category[];
}
