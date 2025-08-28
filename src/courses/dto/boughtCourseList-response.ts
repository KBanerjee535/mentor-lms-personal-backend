import { Field, ObjectType } from '@nestjs/graphql';
import { TotalCount } from '../entities/toalCount.entity';
import { CourseListResponse, PaginatedCourse } from './courseList-response';
import { User as UserDB } from '@prisma/client';

@ObjectType()
export class boughtUsers {
  @Field(() => String, { nullable: true })
  id?: UserDB['id'];

  @Field(() => String, { nullable: true })
  email?: UserDB['email'];
}

@ObjectType()
export class BoughtCourseListResponse extends CourseListResponse {
  @Field(() => [boughtUsers], { nullable: true })
  users?: boughtUsers[];
}

@ObjectType()
export class PaginatedBoughtCourse extends TotalCount {
  @Field(() => [BoughtCourseListResponse])
  boughtCourses: BoughtCourseListResponse[];
}
