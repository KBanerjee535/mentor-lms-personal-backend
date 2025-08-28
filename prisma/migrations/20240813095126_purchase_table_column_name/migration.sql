/*
  Warnings:

  - You are about to drop the column `A` on the `_ChapterToVideo` table. All the data in the column will be lost.
  - You are about to drop the column `B` on the `_ChapterToVideo` table. All the data in the column will be lost.
  - You are about to drop the column `stripePaymentId` on the `purchases` table. All the data in the column will be lost.
  - Added the required column `assigned_by` to the `_ChapterToVideo` table without a default value. This is not possible if the table is not empty.
  - Added the required column `chapter_id` to the `_ChapterToVideo` table without a default value. This is not possible if the table is not empty.
  - Added the required column `order` to the `_ChapterToVideo` table without a default value. This is not possible if the table is not empty.
  - Added the required column `video_id` to the `_ChapterToVideo` table without a default value. This is not possible if the table is not empty.
  - Added the required column `stripe_payment_id` to the `purchases` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "_ChapterToVideo" DROP CONSTRAINT "_ChapterToVideo_A_fkey";

-- DropForeignKey
ALTER TABLE "_ChapterToVideo" DROP CONSTRAINT "_ChapterToVideo_B_fkey";

-- DropIndex
DROP INDEX "_ChapterToVideo_AB_unique";

-- DropIndex
DROP INDEX "_ChapterToVideo_B_index";

-- AlterTable
ALTER TABLE "_ChapterToVideo" DROP COLUMN "A",
DROP COLUMN "B",
ADD COLUMN     "assigned_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "assigned_by" UUID NOT NULL,
ADD COLUMN     "chapter_id" UUID NOT NULL,
ADD COLUMN     "order" INTEGER NOT NULL,
ADD COLUMN     "video_id" UUID NOT NULL,
ADD CONSTRAINT "_ChapterToVideo_pkey" PRIMARY KEY ("chapter_id", "video_id");

-- AlterTable
ALTER TABLE "purchases" DROP COLUMN "stripePaymentId",
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "stripe_payment_id" TEXT NOT NULL,
ADD COLUMN     "updated_at" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP;

-- AddForeignKey
ALTER TABLE "_ChapterToVideo" ADD CONSTRAINT "_ChapterToVideo_chapter_id_fkey" FOREIGN KEY ("chapter_id") REFERENCES "chapters"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_ChapterToVideo" ADD CONSTRAINT "_ChapterToVideo_video_id_fkey" FOREIGN KEY ("video_id") REFERENCES "videos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
