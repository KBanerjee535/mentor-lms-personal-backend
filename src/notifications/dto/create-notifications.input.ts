import { Field, ID, InputType } from '@nestjs/graphql';
import { Notification as NotificationDb } from '@prisma/client';

@InputType()
export class CreateNotificationInput {
  @Field(() => String, { nullable: true })
  description?: NotificationDb['description'];

  @Field(() => ID, { nullable: true })
  userId?: NotificationDb['userId'];

  @Field(() => Boolean, { nullable: true })
  read?: NotificationDb['read'];
}
