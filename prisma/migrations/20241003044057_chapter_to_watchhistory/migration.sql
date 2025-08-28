/*
  Warnings:

  - Added the required column `chapter_id` to the `watchhistory` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "watchhistory" ADD COLUMN     "chapter_id" UUID NOT NULL;

-- AddForeignKey
ALTER TABLE "watchhistory" ADD CONSTRAINT "watchhistory_chapter_id_fkey" FOREIGN KEY ("chapter_id") REFERENCES "chapters"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
