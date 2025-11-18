/*
  Warnings:

  - You are about to drop the column `theraphyPlanItemId` on the `SessionExercise` table. All the data in the column will be lost.
  - Added the required column `therapyPlanItemId` to the `SessionExercise` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "public"."SessionExercise" DROP CONSTRAINT "SessionExercise_theraphyPlanItemId_fkey";

-- AlterTable
ALTER TABLE "SessionExercise" DROP COLUMN "theraphyPlanItemId",
ADD COLUMN     "therapyPlanItemId" TEXT NOT NULL;

-- AddForeignKey
ALTER TABLE "SessionExercise" ADD CONSTRAINT "SessionExercise_therapyPlanItemId_fkey" FOREIGN KEY ("therapyPlanItemId") REFERENCES "TherapyPlanItem"("id") ON DELETE SET NULL ON UPDATE CASCADE;
