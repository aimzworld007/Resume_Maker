ALTER TABLE "resumes" ADD COLUMN "layout" TEXT NOT NULL DEFAULT 'modern';
ALTER TABLE "resumes" ADD COLUMN "clientDraftId" TEXT;
ALTER TABLE "resume_versions" ADD COLUMN "layout" TEXT NOT NULL DEFAULT 'modern';
CREATE UNIQUE INDEX "resumes_userId_clientDraftId_key" ON "resumes"("userId", "clientDraftId");
