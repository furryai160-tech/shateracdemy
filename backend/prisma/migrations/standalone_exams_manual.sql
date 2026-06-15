-- Migration: standalone_exams_attempts_results
-- Run this on your production database

-- Add new columns to Quiz table
ALTER TABLE "Quiz"
    ADD COLUMN IF NOT EXISTS "description"          TEXT,
    ADD COLUMN IF NOT EXISTS "isStandalone"         BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN IF NOT EXISTS "tenantId"             TEXT,
    ADD COLUMN IF NOT EXISTS "maxAttempts"          INTEGER NOT NULL DEFAULT 1,
    ADD COLUMN IF NOT EXISTS "showResults"          BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN IF NOT EXISTS "showCorrectAnswers"   BOOLEAN NOT NULL DEFAULT false;

-- Add foreign key: Quiz -> Tenant
ALTER TABLE "Quiz"
    ADD CONSTRAINT IF NOT EXISTS "Quiz_tenantId_fkey"
    FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id")
    ON DELETE SET NULL ON UPDATE CASCADE;

-- Add new columns to QuizResult table
ALTER TABLE "QuizResult"
    ADD COLUMN IF NOT EXISTS "totalScore" INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS "answers"    JSONB;
