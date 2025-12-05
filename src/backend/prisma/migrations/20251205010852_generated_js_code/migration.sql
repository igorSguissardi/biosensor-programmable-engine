-- AlterTable
ALTER TABLE "TherapyPlan" ADD COLUMN     "generatedJsCode" TEXT;

-- CreateTable
CREATE TABLE "Minigame" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Minigame_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MinigameResult" (
    "id" TEXT NOT NULL,
    "patientId" TEXT NOT NULL,
    "minigameId" TEXT NOT NULL,
    "recordedByUserId" TEXT,
    "score" INTEGER NOT NULL,
    "maxScore" INTEGER,
    "accuracyPct" INTEGER,
    "durationSec" INTEGER,
    "level" TEXT,
    "metadata" JSONB,
    "playedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MinigameResult_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "MinigameResult_patientId_playedAt_idx" ON "MinigameResult"("patientId", "playedAt");

-- CreateIndex
CREATE INDEX "MinigameResult_minigameId_playedAt_idx" ON "MinigameResult"("minigameId", "playedAt");

-- AddForeignKey
ALTER TABLE "MinigameResult" ADD CONSTRAINT "MinigameResult_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "Patient"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MinigameResult" ADD CONSTRAINT "MinigameResult_minigameId_fkey" FOREIGN KEY ("minigameId") REFERENCES "Minigame"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MinigameResult" ADD CONSTRAINT "MinigameResult_recordedByUserId_fkey" FOREIGN KEY ("recordedByUserId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
