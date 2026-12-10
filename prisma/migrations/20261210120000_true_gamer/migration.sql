-- AlterTable
ALTER TABLE "User" ADD COLUMN     "stripeCustomerId" VARCHAR(100),
ADD COLUMN     "stripeSubscriptionId" VARCHAR(100),
ADD COLUMN     "trueGamer" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "trueGamerCancelAt" TIMESTAMP(3),
ADD COLUMN     "trueGamerSince" TIMESTAMP(3);

-- CreateIndex
CREATE UNIQUE INDEX "User_stripeCustomerId_key" ON "User"("stripeCustomerId");

-- CreateIndex
CREATE UNIQUE INDEX "User_stripeSubscriptionId_key" ON "User"("stripeSubscriptionId");

-- CreateIndex
CREATE INDEX "User_trueGamer_idx" ON "User"("trueGamer");

