ALTER TABLE "Job"
ADD COLUMN "workplaceType" TEXT,
ADD COLUMN "scheduleType" TEXT,
ADD COLUMN "opportunityType" TEXT;

ALTER TABLE "SeekerProfile"
ADD COLUMN "acceptableWorkplaces" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
ADD COLUMN "acceptableSchedules" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
ADD COLUMN "acceptableOpportunityTypes" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];