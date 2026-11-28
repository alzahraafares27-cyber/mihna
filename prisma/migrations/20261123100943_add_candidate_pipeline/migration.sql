-- CreateTable
CREATE TABLE "CandidatePipeline" (
    "id" TEXT NOT NULL,
    "seekerId" TEXT NOT NULL,
    "jobId" TEXT NOT NULL,
    "accessStatus" TEXT NOT NULL DEFAULT 'NOT_REQUESTED',
    "requestedAt" TIMESTAMP(3),
    "respondedAt" TIMESTAMP(3),
    "revokedAt" TIMESTAMP(3),
    "hiringStatus" TEXT NOT NULL DEFAULT 'NOT_STARTED',
    "hiredAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CandidatePipeline_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "CandidatePipeline_seekerId_idx" ON "CandidatePipeline"("seekerId");

-- CreateIndex
CREATE INDEX "CandidatePipeline_jobId_idx" ON "CandidatePipeline"("jobId");

-- CreateIndex
CREATE INDEX "CandidatePipeline_accessStatus_idx" ON "CandidatePipeline"("accessStatus");

-- CreateIndex
CREATE INDEX "CandidatePipeline_hiringStatus_idx" ON "CandidatePipeline"("hiringStatus");

-- CreateIndex
CREATE UNIQUE INDEX "CandidatePipeline_jobId_seekerId_key" ON "CandidatePipeline"("jobId", "seekerId");

-- AddForeignKey
ALTER TABLE "CandidatePipeline" ADD CONSTRAINT "CandidatePipeline_seekerId_fkey" FOREIGN KEY ("seekerId") REFERENCES "SeekerProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CandidatePipeline" ADD CONSTRAINT "CandidatePipeline_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "Job"("id") ON DELETE CASCADE ON UPDATE CASCADE;
