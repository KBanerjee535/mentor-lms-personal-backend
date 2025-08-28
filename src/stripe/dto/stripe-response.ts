import { Field, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class StripeResponse {
  @Field(() => String)
  checkoutUrl: string;
}
