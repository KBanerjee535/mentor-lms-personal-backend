import { Field, InputType } from '@nestjs/graphql';

@InputType()
export class ToggleCourseInput {
  @Field(() => Boolean)
  courseStatus: boolean;
}
