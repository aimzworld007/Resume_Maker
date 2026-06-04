ALTER TABLE "users"
ADD COLUMN "username" TEXT;

CREATE UNIQUE INDEX "users_username_key" ON "users"("username");

ALTER TABLE "resume_shares"
ADD COLUMN "permanentUserId" TEXT;

CREATE UNIQUE INDEX "resume_shares_permanentUserId_key" ON "resume_shares"("permanentUserId");

ALTER TABLE "resume_shares"
ADD CONSTRAINT "resume_shares_permanentUserId_fkey"
FOREIGN KEY ("permanentUserId") REFERENCES "users"("id")
ON DELETE SET NULL ON UPDATE CASCADE;
