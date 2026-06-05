import { AiProvider } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { decryptSecret, encryptSecret } from "@/lib/secret-crypto";

export const systemAiSettingId = "system";

export const providerDefaults: Record<AiProvider, { label: string; model: string }> = {
  OPENAI: { label: "OpenAI", model: "gpt-4o-mini" },
  GEMINI: { label: "Gemini", model: "gemini-1.5-flash" }
};

export type AiRuntimeConfig = {
  provider: AiProvider;
  model: string;
  apiKey: string;
  source: "user" | "system" | "env";
};

export function hasStoredSecret(value?: string | null) {
  return Boolean(value);
}

export async function getSystemAiSetting() {
  return prisma.systemAiSetting.upsert({
    where: { id: systemAiSettingId },
    update: {},
    create: {
      id: systemAiSettingId,
      enabled: Boolean(process.env.OPENAI_API_KEY),
      provider: AiProvider.OPENAI,
      model: process.env.OPENAI_MODEL ?? providerDefaults.OPENAI.model,
      encryptedKey: process.env.OPENAI_API_KEY ? encryptSecret(process.env.OPENAI_API_KEY) : null
    }
  });
}

export async function getAiRuntimeConfig(userId?: string | null) {
  if (userId) {
    const userCredential = await prisma.userAiCredential.findUnique({ where: { userId } });
    if (userCredential?.enabled && userCredential.encryptedKey) {
      return {
        provider: userCredential.provider,
        model: userCredential.model || providerDefaults[userCredential.provider].model,
        apiKey: decryptSecret(userCredential.encryptedKey),
        source: "user"
      } satisfies AiRuntimeConfig;
    }
  }

  const systemSetting = await prisma.systemAiSetting.findUnique({ where: { id: systemAiSettingId } });
  if (systemSetting?.enabled && systemSetting.encryptedKey) {
    return {
      provider: systemSetting.provider,
      model: systemSetting.model || providerDefaults[systemSetting.provider].model,
      apiKey: decryptSecret(systemSetting.encryptedKey),
      source: "system"
    } satisfies AiRuntimeConfig;
  }

  if (process.env.OPENAI_API_KEY) {
    return {
      provider: AiProvider.OPENAI,
      model: process.env.OPENAI_MODEL ?? providerDefaults.OPENAI.model,
      apiKey: process.env.OPENAI_API_KEY,
      source: "env"
    } satisfies AiRuntimeConfig;
  }

  return null;
}
