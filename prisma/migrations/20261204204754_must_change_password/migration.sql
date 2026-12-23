-- AlterTable
ALTER TABLE "user" ADD COLUMN     "changePasswordExpiry" TIMESTAMPTZ(3),
ADD COLUMN     "mustChangePassword" BOOLEAN NOT NULL DEFAULT false;
