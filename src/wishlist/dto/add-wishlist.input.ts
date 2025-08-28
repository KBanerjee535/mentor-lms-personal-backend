import { Field, Float, InputType, Int } from '@nestjs/graphql';

@InputType()
export class ToggleWishlistInput {
    @Field()
    courseId: string;
}
