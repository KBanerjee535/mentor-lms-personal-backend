import { Chapter, Video, Course as PrismaCourse } from '@prisma/client';
import { File } from '../upload/entities/files.entity';

// Import necessary types from Prisma
export interface UserPayload {
  email: string;
  sub: string;
  role?: object;
}

// Define the structure for wishlistedBy and other nested properties if needed
interface WishlistedBy {
  userId: string; // Assuming userId is of type string, adjust if it's different
}

interface chapterVideos extends Chapter {
  videos: {
    video: Video;
  }[];
}

// Extend the Prisma Course type
export interface courseWishlisted extends PrismaCourse {
  wishListed?: boolean;
  wishlistedBy?: WishlistedBy[]; // Add wishlistedBy as an optional property
  chapters?: chapterVideos[];
  completionPercent?: Number;
  upload?: File;
}
