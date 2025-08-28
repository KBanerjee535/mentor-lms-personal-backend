import { Field, InputType } from '@nestjs/graphql';

@InputType()
export class viewCourseInputArgs {
  @Field()
  id: string;
}
