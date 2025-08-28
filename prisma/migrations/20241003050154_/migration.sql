/*
  Warnings:

  - A unique constraint covering the columns `[user_id,course_id,video_id,chapter_id]` on the table `watchhistory` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "watchhistory_user_id_course_id_video_id_key";

-- CreateIndex
CREATE UNIQUE INDEX "watchhistory_user_id_course_id_video_id_chapter_id_key" ON "watchhistory"("user_id", "course_id", "video_id", "chapter_id");
