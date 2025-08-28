/*
  Warnings:

  - Added the required column `keyword` to the `keyword` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "keyword" ADD COLUMN     "keyword" TEXT NOT NULL;
