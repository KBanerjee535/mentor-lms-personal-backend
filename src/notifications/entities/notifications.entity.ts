import { Field, ObjectType, ID } from '@nestjs/graphql';
import { Notification as NotificationDb } from '@prisma/client';
import { TotalCount } from 'src/courses/entities/toalCount.entity';

@ObjectType()
export class Notifications {
  @Field(() => ID)
  id: NotificationDb['id'];

  @Field(() => String, { nullable: true })
  description?: NotificationDb['description'];

  @Field(() => Boolean, { nullable: true })
  read?: NotificationDb['read'];
}

@ObjectType()
export class PaginatedNotifications extends TotalCount {
  @Field(() => [Notifications])
  notifications: Notifications[];
}
