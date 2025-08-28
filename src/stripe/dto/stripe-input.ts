import { Field, InputType } from '@nestjs/graphql';

@InputType()
export class StripeInputArgs {
  @Field()
  courseId: string;
}
