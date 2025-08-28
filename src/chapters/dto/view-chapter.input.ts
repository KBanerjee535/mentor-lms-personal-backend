import { Field, InputType } from '@nestjs/graphql';

@InputType()
export class ViewChapterInput {
    @Field()
    chapterId: string;
}
