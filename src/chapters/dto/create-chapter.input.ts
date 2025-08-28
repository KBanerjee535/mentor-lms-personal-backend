import { Field, InputType } from '@nestjs/graphql';

@InputType()
export class CreateChapterInput {
    @Field()
    title: string;

    @Field()
    description: string;

    @Field()
    courseId: string;
}
