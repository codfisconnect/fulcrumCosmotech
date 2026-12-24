ALTER TABLE "academy_applications"
  ADD COLUMN "courseTitleSnapshot" TEXT,
  ADD COLUMN "status" TEXT NOT NULL DEFAULT 'NEW';

ALTER TABLE "enquiries"
  ADD COLUMN "status" TEXT NOT NULL DEFAULT 'NEW';

CREATE INDEX "academy_applications_status_createdAt_idx"
  ON "academy_applications"("status", "createdAt");

CREATE INDEX "enquiries_status_createdAt_idx"
  ON "enquiries"("status", "createdAt");
