CREATE TYPE "AiProvider" AS ENUM ('OPENAI', 'GEMINI');

CREATE TABLE "system_ai_settings" (
  "id" TEXT NOT NULL DEFAULT 'system',
  "enabled" BOOLEAN NOT NULL DEFAULT false,
  "provider" "AiProvider" NOT NULL DEFAULT 'OPENAI',
  "model" TEXT NOT NULL DEFAULT 'gpt-4o-mini',
  "encryptedKey" TEXT,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "system_ai_settings_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "user_ai_credentials" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "enabled" BOOLEAN NOT NULL DEFAULT false,
  "provider" "AiProvider" NOT NULL DEFAULT 'OPENAI',
  "model" TEXT,
  "encryptedKey" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "user_ai_credentials_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "user_ai_credentials_userId_key" ON "user_ai_credentials"("userId");

ALTER TABLE "user_ai_credentials"
ADD CONSTRAINT "user_ai_credentials_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
