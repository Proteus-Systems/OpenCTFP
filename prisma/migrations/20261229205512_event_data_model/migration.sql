-- CreateEnum
CREATE TYPE "event_state" AS ENUM ('DRAFT', 'SCHEDULED', 'LIVE', 'PAUSED', 'ENDED', 'REVEALED');

-- CreateEnum
CREATE TYPE "join_mode" AS ENUM ('PUBLIC', 'CODE');

-- CreateEnum
CREATE TYPE "hint_mode" AS ENUM ('FREE', 'COST');

-- CreateEnum
CREATE TYPE "membership_status" AS ENUM ('ACTIVE', 'KICKED', 'BANNED');

-- CreateTable
CREATE TABLE "event" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "organiserId" TEXT NOT NULL,
    "joinCode" TEXT NOT NULL,
    "joinMode" "join_mode" NOT NULL DEFAULT 'CODE',
    "allowGuests" BOOLEAN NOT NULL DEFAULT true,
    "maxPlayers" INTEGER,
    "state" "event_state" NOT NULL DEFAULT 'DRAFT',
    "startsAt" TIMESTAMPTZ(3),
    "endsAt" TIMESTAMPTZ(3),
    "durationMinutes" INTEGER,
    "pausedAt" TIMESTAMPTZ(3),
    "totalPausedMs" INTEGER NOT NULL DEFAULT 0,
    "hintMode" "hint_mode" NOT NULL DEFAULT 'FREE',
    "freezeMinutes" INTEGER NOT NULL DEFAULT 0,
    "countsTowardsGlobal" BOOLEAN NOT NULL DEFAULT true,
    "signingKey" TEXT NOT NULL,
    "archivedAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "event_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "challenge" (
    "id" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "manifestId" TEXT,
    "order" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "points" INTEGER NOT NULL,
    "hidden" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "challenge_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hint" (
    "id" TEXT NOT NULL,
    "challengeId" TEXT NOT NULL,
    "order" INTEGER NOT NULL,
    "text" TEXT NOT NULL,
    "cost" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "hint_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "event_membership" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "joinedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status" "membership_status" NOT NULL DEFAULT 'ACTIVE',
    "finalRank" INTEGER,

    CONSTRAINT "event_membership_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "event_joinCode_key" ON "event"("joinCode");

-- CreateIndex
CREATE INDEX "event_organiserId_idx" ON "event"("organiserId");

-- CreateIndex
CREATE UNIQUE INDEX "challenge_eventId_manifestId_key" ON "challenge"("eventId", "manifestId");

-- CreateIndex
CREATE INDEX "hint_challengeId_idx" ON "hint"("challengeId");

-- CreateIndex
CREATE INDEX "event_membership_eventId_idx" ON "event_membership"("eventId");

-- CreateIndex
CREATE UNIQUE INDEX "event_membership_userId_eventId_key" ON "event_membership"("userId", "eventId");

-- AddForeignKey
ALTER TABLE "event" ADD CONSTRAINT "event_organiserId_fkey" FOREIGN KEY ("organiserId") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "challenge" ADD CONSTRAINT "challenge_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "event"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hint" ADD CONSTRAINT "hint_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "challenge"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "event_membership" ADD CONSTRAINT "event_membership_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "event_membership" ADD CONSTRAINT "event_membership_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "event"("id") ON DELETE CASCADE ON UPDATE CASCADE;
