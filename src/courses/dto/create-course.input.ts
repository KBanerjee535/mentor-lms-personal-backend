import { Field, Float, ID, InputType, Int } from '@nestjs/graphql';
import { GraphQLUpload } from 'graphql-upload-ts';
import { FileUpload } from 'src/types/inputtypes/fileUpload';

@InputType()
export class CreateCourseInput {
  @Field()
  name: string;

  @Field()
  description: string;

  @Field(() => Int)
  difficulty: number;

  @Field(() => Float)
  price: number;

  @Field(() => [String])
  keywords?: string[];

  @Field(() => [String])
  categories?: string[];

  @Field(() => ID, { nullable: true })
  thumbnail?: string;
}
