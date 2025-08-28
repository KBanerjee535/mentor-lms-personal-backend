import { Field, ObjectType } from '@nestjs/graphql';
import {
  User as UserDB,
  Role as RoleDB,
  Keyword as KeywordDB,
} from '@prisma/client';
import { Exclude } from 'class-transformer';
import { Keyword } from '../../keywords/entities/keywords.entity';
import { TotalCount } from 'src/courses/entities/toalCount.entity';

@ObjectType()
export class RoleResponse {
  @Field(() => String)
  id: RoleDB['id'];

  @Field(() => String)
  name: RoleDB['name'];
}

@ObjectType()
export class User {
  @Field(() => String)
  id: UserDB['id'];

  @Field(() => String, { nullable: true })
  username: UserDB['username'];

  @Field(() => String, { nullable: true })
  name: UserDB['name'];

  @Field(() => String)
  email: UserDB['email'];

  @Exclude()
  password: UserDB['password'];

  @Field(() => Date)
  createdAt: UserDB['createdAt'];

  @Field(() => Date, { nullable: true })
  updatedAt: UserDB['updatedAt'] | null;

  @Field(() => Boolean)
  deactivated: UserDB['deactivated'];

  @Field(() => [Keyword], { nullable: true })
  keywords?: KeywordDB;

  @Field(() => RoleResponse, { nullable: true })
  role: RoleResponse;
}

@ObjectType()
export class PaginatedUser extends TotalCount {
  @Field(() => [User])
  users: User[];
}
