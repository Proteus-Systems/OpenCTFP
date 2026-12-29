-- AlterTable
ALTER TABLE "event" ADD COLUMN     "createdById" TEXT;

-- CreateIndex
CREATE INDEX "event_createdById_idx" ON "event"("createdById");

-- AddForeignKey
ALTER TABLE "event" ADD CONSTRAINT "event_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Fill in the creator for existing events
UPDATE "event" SET "createdById" = "organiserId";