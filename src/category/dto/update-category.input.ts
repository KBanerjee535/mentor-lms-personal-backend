import { Field, InputType } from '@nestjs/graphql';
import { UniqueIdentifierInput } from '../../types/inputtypes/unique-id.input';

@InputType()
export class UpdateCategoryInput {
  @Field({ nullable: true })
  name: string;
}
