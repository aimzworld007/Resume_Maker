-- CreateEnum
CREATE TYPE "AssetKind" AS ENUM ('PROFILE_PHOTO');

-- CreateTable
CREATE TABLE "assets" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "storageKey" TEXT NOT NULL,
  "kind" "AssetKind" NOT NULL,
  "mimeType" TEXT NOT NULL,
  "size" INTEGER NOT NULL,
  "width" INTEGER,
  "height" INTEGER,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "deletedAt" TIMESTAMP(3),

  CONSTRAINT "assets_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "assets_storageKey_key" ON "assets"("storageKey");

-- CreateIndex
CREATE INDEX "assets_userId_kind_deletedAt_idx" ON "assets"("userId", "kind", "deletedAt");

-- CreateIndex
CREATE INDEX "candidate_profiles_photoAssetId_idx" ON "candidate_profiles"("photoAssetId");

-- Remove legacy embedded profile pictures before enforcing asset-backed storage.
UPDATE "users"
SET "image" = NULL
WHERE "image" LIKE 'data:image/%';

UPDATE "candidate_profiles"
SET
  "data" = jsonb_set("data", '{personalInfo,photo}', '""'::jsonb, true),
  "photoAssetId" = NULL
WHERE COALESCE("data" #>> '{personalInfo,photo}', '') <> ''
   OR "photoAssetId" IS NOT NULL;

UPDATE "resumes"
SET "data" = jsonb_set("data", '{personalInfo,photo}', '""'::jsonb, true)
WHERE COALESCE("data" #>> '{personalInfo,photo}', '') <> '';

UPDATE "resume_versions"
SET "data" = jsonb_set("data", '{personalInfo,photo}', '""'::jsonb, true)
WHERE COALESCE("data" #>> '{personalInfo,photo}', '') <> '';

-- AddForeignKey
ALTER TABLE "assets" ADD CONSTRAINT "assets_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "candidate_profiles" ADD CONSTRAINT "candidate_profiles_photoAssetId_fkey" FOREIGN KEY ("photoAssetId") REFERENCES "assets"("id") ON DELETE SET NULL ON UPDATE CASCADE;
