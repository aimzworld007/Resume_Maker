CREATE TABLE "resume_shares" (
    "id" TEXT NOT NULL,
    "resumeId" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "layout" TEXT NOT NULL,
    "snapshot" JSONB NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "allowDownload" BOOLEAN NOT NULL DEFAULT true,
    "publishedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "expiresAt" TIMESTAMP(3),

    CONSTRAINT "resume_shares_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "resume_shares_resumeId_key" ON "resume_shares"("resumeId");
CREATE UNIQUE INDEX "resume_shares_slug_key" ON "resume_shares"("slug");

ALTER TABLE "resume_shares"
ADD CONSTRAINT "resume_shares_resumeId_fkey"
FOREIGN KEY ("resumeId") REFERENCES "resumes"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
