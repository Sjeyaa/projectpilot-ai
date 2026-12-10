/*
  Warnings:

  - A unique constraint covering the columns `[verificationTokenHash]` on the table `EmailOtp` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "EmailOtp" ADD COLUMN     "verificationTokenHash" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "EmailOtp_verificationTokenHash_key" ON "EmailOtp"("verificationTokenHash");
