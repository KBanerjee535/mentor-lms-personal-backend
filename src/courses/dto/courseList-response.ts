import { Field, Float, ID, Int, ObjectType } from '@nestjs/graphql';
import { Category } from '../../category/entities/category.entity';
import { TotalCount } from '../entities/toalCount.entity';
import { Keyword } from '../../keywords/entities/keywords.entity';
import { Chapter } from '../../chapters/entities/chapter.entity';
import { Course as CourseDb } from '@prisma/client';
import { File } from '../../upload/entities/files.entity';

@ObjectType()
export class CourseListResponse {
  @Field(() => ID)
  id: string;

  @Field(() => String)
  name: string;

  @Field(() => String)
  description: string;

  @Field(() => [Category])
  categories: Category;

  @Field(() => Int)
  difficulty: number;

  @Field(() => Float)
  price: number;

  @Field(() => Date)
  createdAt: Date;

  @Field(() => Date)
  updatedAt: Date;

  @Field(() => [Keyword])
  keywords: Keyword[];

  @Field(() => Boolean, { nullable: true })
  courseStatus?: CourseDb['courseStatus'];

  @Field(() => [Chapter], { nullable: true })
  chapters: Chapter[];

  @Field(() => Boolean)
  wishListed: boolean;

  @Field(() => File, { nullable: true })
  thumbnail?: File;

  @Field(() => Number, { nullable: true })
  completionPercent: number;
}

@ObjectType()
export class PaginatedCourse extends TotalCount {
  @Field(() => [CourseListResponse])
  courses: CourseListResponse[];
}
