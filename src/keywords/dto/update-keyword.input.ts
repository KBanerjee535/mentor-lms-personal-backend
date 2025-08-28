import { Field, InputType } from "@nestjs/graphql";

@InputType()
export class UpdateKeywordInput {
    @Field()
    keyword: string;
}