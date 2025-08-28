import { InputType, Field } from '@nestjs/graphql';
import { IsEmail } from 'class-validator';

@InputType()
export class CreateAdminInput {
  @Field()
  email: string;

  @Field()
  username: string;
}
