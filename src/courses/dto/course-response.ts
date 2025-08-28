import { Field, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class CourseResponse {
  @Field(() => String)
  id: string;
}
