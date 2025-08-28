import { InputType, Field, Float, ID } from '@nestjs/graphql';
import { UUID } from 'crypto';

@InputType()
export class UpdateWatchHistoryInput {
  @Field(() => ID)
  videoId: string;

  @Field(() => ID)
  courseId: string;

  @Field(() => ID)
  chapterId: string;

  @Field(() => Float)
  playedTill: number;

  @Field(() => Date, { nullable: true })
  startedOn: Date;

  @Field(() => Date)
  endedOn: Date;
}
