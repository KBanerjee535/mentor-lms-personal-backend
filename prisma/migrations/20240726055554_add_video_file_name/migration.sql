/*
  Warnings:

  - You are about to drop the column `playedTill` on the `watchhistory` table. All the data in the column will be lost.
  - Added the required column `filename` to the `videos` table without a default value. This is not possible if the table is not empty.
  - Added the required column `played_till` to the `watchhistory` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "videos" ADD COLUMN     "filename" VARCHAR(255) NOT NULL;

-- AlterTable
ALTER TABLE "watchhistory" DROP COLUMN "playedTill",
ADD COLUMN     "played_till" REAL NOT NULL;

-- CreateTable
CREATE TABLE "Purchases" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "stripePaymentId" TEXT NOT NULL,
    "user_id" UUID NOT NULL,
    "course_id" UUID NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "Purchases_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Purchases" ADD CONSTRAINT "Purchases_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Purchases" ADD CONSTRAINT "Purchases_course_id_fkey" FOREIGN KEY ("course_id") REFERENCES "courses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
