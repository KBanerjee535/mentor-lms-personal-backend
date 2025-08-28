import { Field, Float, ObjectType } from '@nestjs/graphql';
import { Video as VideoDb } from '@prisma/client';
import { TotalCount } from '../../courses/entities/toalCount.entity';

@ObjectType()
export class Video {
  @Field(() => String, { nullable: true })
  @Field(() => String)
  id: VideoDb['id'];

  @Field(() => String, { nullable: true })
  name: VideoDb['name'];

  @Field(() => String, { nullable: true })
  description: VideoDb['description'];

  @Field(() => String, { nullable: true })
  playtime: VideoDb['playtime'];

  @Field(() => String, { nullable: true })
  filename: VideoDb['filename'];

  @Field(() => Number, { nullable: true })
  completionPercent: number;

  @Field(() => String, { nullable: true })
  thumbnail?: string;
}

@ObjectType()
export class PaginatedVideo extends TotalCount {
  @Field(() => [Video])
  video: Video[];
}
