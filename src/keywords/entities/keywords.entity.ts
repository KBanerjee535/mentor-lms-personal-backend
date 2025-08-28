import { Field, ObjectType } from '@nestjs/graphql';
import { Keyword as KeywordDb } from '@prisma/client';
import { TotalCount } from 'src/courses/entities/toalCount.entity';

@ObjectType()
export class Keyword {
  @Field(() => String)
  id: KeywordDb['id'];

  @Field(() => String)
  keyword: KeywordDb['keyword'];
}

@ObjectType()
export class PaginatedKeyword extends TotalCount {
  @Field(() => [Keyword])
  keywords: Keyword[];
}
