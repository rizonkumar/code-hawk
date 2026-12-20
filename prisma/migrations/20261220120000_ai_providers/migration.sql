/*
  AI providers, secure key storage, richer review records and RAG index state.

  - Drops "user_usage": its counters were derived data. Usage is now computed
    from the "review" and "repository" tables (see module/payment/lib/subscription.ts).
  - Failed reviews previously stored the error message in "review"; it moves to "error".
*/
-- DropForeignKey
ALTER TABLE "user_usage" DROP CONSTRAINT "user_usage_userId_fkey";

-- AlterTable
ALTER TABLE "repository" ADD COLUMN     "indexError" TEXT,
ADD COLUMN     "indexStatus" TEXT NOT NULL DEFAULT 'idle',
ADD COLUMN     "indexedAt" TIMESTAMP(3),
ADD COLUMN     "indexedFiles" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "review" ADD COLUMN     "durationMs" INTEGER,
ADD COLUMN     "error" TEXT,
ADD COLUMN     "headSha" TEXT,
ADD COLUMN     "issueCounts" JSONB,
ADD COLUMN     "model" TEXT,
ADD COLUMN     "provider" TEXT,
ADD COLUMN     "result" JSONB,
ADD COLUMN     "trigger" TEXT NOT NULL DEFAULT 'webhook',
ADD COLUMN     "verdict" TEXT,
ALTER COLUMN "review" SET DEFAULT '',
ALTER COLUMN "status" SET DEFAULT 'pending';

-- DropTable
DROP TABLE "user_usage";

-- CreateTable
CREATE TABLE "ai_settings" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "provider" TEXT NOT NULL DEFAULT 'google',
    "model" TEXT NOT NULL,
    "customInstructions" TEXT,
    "ollamaBaseUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ai_settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "provider_credential" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "encryptedKey" TEXT NOT NULL,
    "keyHint" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "provider_credential_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ai_settings_userId_key" ON "ai_settings"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "provider_credential_userId_provider_key" ON "provider_credential"("userId", "provider");

-- CreateIndex
CREATE INDEX "review_repositoryId_pullRequestNumber_idx" ON "review"("repositoryId", "pullRequestNumber");

-- CreateIndex
CREATE INDEX "review_status_idx" ON "review"("status");

-- CreateIndex
CREATE INDEX "review_createdAt_idx" ON "review"("createdAt");

-- AddForeignKey
ALTER TABLE "ai_settings" ADD CONSTRAINT "ai_settings_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "provider_credential" ADD CONSTRAINT "provider_credential_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- Backfill: move error text of legacy failed reviews into the new column
UPDATE "review" SET "error" = "review", "review" = '' WHERE "status" = 'failed';
