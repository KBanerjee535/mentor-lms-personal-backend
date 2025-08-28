import { Field, InputType } from "@nestjs/graphql";

@InputType()
export class CreateKeywordInput {
    @Field()
    keyword: string;
}