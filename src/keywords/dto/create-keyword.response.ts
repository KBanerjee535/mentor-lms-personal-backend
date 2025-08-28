import { Field, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class KeywordResponse {
    @Field(() => String)
    id: string;
}
