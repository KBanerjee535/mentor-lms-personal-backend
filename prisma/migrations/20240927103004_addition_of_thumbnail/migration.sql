/*
  Warnings:

  - A unique constraint covering the columns `[thumbnail]` on the table `courses` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "courses" ADD COLUMN     "thumbnail" UUID;

-- CreateIndex
CREATE UNIQUE INDEX "courses_thumbnail_key" ON "courses"("thumbnail");

-- AddForeignKey
ALTER TABLE "courses" ADD CONSTRAINT "courses_thumbnail_fkey" FOREIGN KEY ("thumbnail") REFERENCES "upload"("id") ON DELETE SET NULL ON UPDATE CASCADE;
