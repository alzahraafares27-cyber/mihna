-- CreateTable
CREATE TABLE "CareerLearningResource" (
    "id" TEXT NOT NULL,
    "identityKey" TEXT NOT NULL,
    "title" JSONB NOT NULL,
    "description" JSONB NOT NULL,
    "canonicalUrl" TEXT,
    "provider" JSONB NOT NULL,
    "type" TEXT NOT NULL,
    "languages" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "languageRequirements" JSONB,
    "levels" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "categories" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "skills" JSONB NOT NULL,
    "access" TEXT NOT NULL,
    "requiresRegistration" BOOLEAN,
    "trustLevel" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "verificationStatus" TEXT NOT NULL DEFAULT 'unverified',
    "lastCheckedAt" TIMESTAMP(3),
    "checkedBy" TEXT,
    "verificationNotes" TEXT,
    "source" TEXT NOT NULL DEFAULT 'AI',
    "sourceMetadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CareerLearningResource_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "CareerLearningResource_identityKey_key" ON "CareerLearningResource"("identityKey");

-- CreateIndex
CREATE INDEX "CareerLearningResource_status_idx" ON "CareerLearningResource"("status");

-- CreateIndex
CREATE INDEX "CareerLearningResource_verificationStatus_idx" ON "CareerLearningResource"("verificationStatus");

-- CreateIndex
CREATE INDEX "CareerLearningResource_trustLevel_idx" ON "CareerLearningResource"("trustLevel");

-- CreateIndex
CREATE INDEX "CareerLearningResource_source_idx" ON "CareerLearningResource"("source");
