import { Field, ObjectType } from '@nestjs/graphql';
import { Chapter as ChapterDb } from '@prisma/client';
import { TotalCount } from '../../courses/entities/toalCount.entity';
import { Video } from '../../upload/entities/videos.entity';

@ObjectType()
export class Chapter {
  @Field(() => String)
  id: ChapterDb['id'];

  @Field(() => String)
  title: ChapterDb['title'];

  @Field(() => String)
  description: ChapterDb['description'];

  @Field(() => [Video], { nullable: true })
  videos: Video[];
}

@ObjectType()
export class PaginatedChapter extends TotalCount {
  @Field(() => [Chapter])
  chapters: Chapter[];
}
