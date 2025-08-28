import { CreateNotificationInput } from './create-notifications.input';
import { InputType, Field, PartialType } from '@nestjs/graphql';

@InputType()
export class UpdateNotificationInput extends PartialType(
  CreateNotificationInput,
) {
  @Field(() => String)
  id: string;
}
