import { Field, InputType } from '@nestjs/graphql';

@InputType()
export class ListChaptersInput {
    @Field()
    courseId: string;
}
