import { Field, InputType } from '@nestjs/graphql';

@InputType()
export class UpdateChapterInput {

    @Field(() => String)
    title: string;

    @Field(() => String)
    description: string;

    @Field(() => [String])
    videos: string[]
}