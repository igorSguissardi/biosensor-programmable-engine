/*
  Warnings:

  - You are about to drop the column `exerciseDefId` on the `SessionExercise` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[patientId,therapistId,isActive]` on the table `TherapyPlan` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[planId,order]` on the table `TherapyPlanItem` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `theraphyPlanItemId` to the `SessionExercise` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "public"."SessionExercise" DROP CONSTRAINT "SessionExercise_exerciseDefId_fkey";

-- AlterTable
ALTER TABLE "SessionExercise" DROP COLUMN "exerciseDefId",
ADD COLUMN     "theraphyPlanItemId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "TherapyPlanItem" ADD COLUMN     "data" JSONB,
ADD COLUMN     "description" TEXT,
ADD COLUMN     "weight" DOUBLE PRECISION NOT NULL DEFAULT 1.0,
ALTER COLUMN "exerciseDefId" DROP NOT NULL;

-- CreateTable
CREATE TABLE "SessionReading" (
    "id" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "sensorId" TEXT,
    "timestamp" TIMESTAMP(3) NOT NULL,
    "payload" JSONB NOT NULL,

    CONSTRAINT "SessionReading_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MetricSnapshot" (
    "id" TEXT NOT NULL,
    "patientId" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "grip" TEXT,
    "avgForcePct" INTEGER,
    "successRatePct" INTEGER,
    "sessionsCount" INTEGER DEFAULT 0,

    CONSTRAINT "MetricSnapshot_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "File" (
    "id" TEXT NOT NULL,
    "ownerUserId" TEXT,
    "patientId" TEXT,
    "sessionId" TEXT,
    "path" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "File_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SessionReading_sessionId_idx" ON "SessionReading"("sessionId");

-- CreateIndex
CREATE INDEX "SessionReading_timestamp_idx" ON "SessionReading"("timestamp");

-- CreateIndex
CREATE INDEX "MetricSnapshot_patientId_date_idx" ON "MetricSnapshot"("patientId", "date");

-- CreateIndex
CREATE INDEX "File_patientId_idx" ON "File"("patientId");

-- CreateIndex
CREATE INDEX "File_sessionId_idx" ON "File"("sessionId");

-- CreateIndex
CREATE UNIQUE INDEX "TherapyPlan_patientId_therapistId_isActive_key" ON "TherapyPlan"("patientId", "therapistId", "isActive");

-- CreateIndex
CREATE UNIQUE INDEX "TherapyPlanItem_planId_order_key" ON "TherapyPlanItem"("planId", "order");

-- AddForeignKey
ALTER TABLE "SessionExercise" ADD CONSTRAINT "SessionExercise_theraphyPlanItemId_fkey" FOREIGN KEY ("theraphyPlanItemId") REFERENCES "TherapyPlanItem"("id") ON DELETE SET NULL ON UPDATE CASCADE;
