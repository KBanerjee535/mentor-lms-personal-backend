import { Field, InputType, Int } from '@nestjs/graphql';

@InputType()
export class FilterCourseInputs {
  @Field(() => Date, { nullable: true })
  fromDate?: Date;

  @Field(() => Date, { nullable: true })
  toDate?: Date;

  @Field(() => [String], { nullable: true })
  categories?: string[];

  @Field(() => [String], { nullable: true })
  keywords?: string[];
}
