import { Field, ObjectType } from '@nestjs/graphql';
import { Course as CourseDb } from '@prisma/client';
import { File } from '../../upload/entities/files.entity';

@ObjectType()
export class Course {
  @Field(() => String)
  id: CourseDb['id'];

  @Field(() => String)
  name: CourseDb['name'];

  @Field(() => String, { nullable: true })
  description?: CourseDb['description'];

  @Field(() => String, { nullable: true })
  difficulty?: CourseDb['difficulty'];

  @Field(() => String, { nullable: true })
  price?: CourseDb['price'];

  @Field(() => Boolean, { nullable: true })
  status?: CourseDb['courseStatus'];

  @Field(() => File, { nullable: true })
  thumbnail?: File;
}
