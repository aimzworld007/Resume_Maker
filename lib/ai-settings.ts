import { AiProvider } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { decryptSecret, encryptSecret } from "@/lib/secret-crypto";

export const systemAiSettingId = "system";

export const providerDefaults: Record<AiProvider, { label: string; model: string; keyUrl: string; tip: string }> = {
  OPENAI: {
    label: "OpenAI",
    model: "gpt-4o-mini",
    keyUrl: "https://platform.openai.com/api-keys",
    tip: "Create a project API key in the OpenAI dashboard, then paste the secret key here."
  },
  GEMINI: {
    label: "Gemini",
    model: "gemini-1.5-flash",
    keyUrl: "https://aistudio.google.com/app/apikey",
    tip: "Create an API key in Google AI Studio and use a Gemini model name such as gemini-1.5-flash."
  },
  OPENROUTER: {
    label: "OpenRouter",
    model: "openai/gpt-4o-mini",
    keyUrl: "https://openrouter.ai/keys",
    tip: "Create an OpenRouter key, then choose any OpenRouter model slug. For free usage, pick a model marked free in OpenRouter."
  }
};

export const providerModelOptions: Record<AiProvider, { label: string; value: string }[]> = {
  OPENAI: [
    { label: "GPT-4o mini", value: "gpt-4o-mini" },
    { label: "GPT-4.1 mini", value: "gpt-4.1-mini" },
    { label: "GPT-4.1 nano", value: "gpt-4.1-nano" }
  ],
  GEMINI: [
    { label: "Gemini 1.5 Flash", value: "gemini-1.5-flash" },
    { label: "Gemini 2.0 Flash", value: "gemini-2.0-flash" },
    { label: "Gemini 2.0 Flash Lite", value: "gemini-2.0-flash-lite" }
  ],
  OPENROUTER: [
    { label: "DeepSeek Chat v3 free", value: "deepseek/deepseek-chat-v3-0324:free" },
    { label: "Gemini Flash free", value: "google/gemini-2.0-flash-exp:free" },
    { label: "Llama 3.1 8B free", value: "meta-llama/llama-3.1-8b-instruct:free" },
    { label: "Qwen 2.5 72B free", value: "qwen/qwen-2.5-72b-instruct:free" }
  ]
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

function envProvider(value?: string) {
  const normalized = value?.trim().toUpperCase();
  if (normalized === AiProvider.GEMINI) return AiProvider.GEMINI;
  if (normalized === AiProvider.OPENROUTER) return AiProvider.OPENROUTER;
  return AiProvider.OPENAI;
}

function getProviderEnvKey(provider: AiProvider) {
  if (provider === AiProvider.GEMINI) return process.env.GEMINI_API_KEY;
  if (provider === AiProvider.OPENROUTER) return process.env.OPENROUTER_API_KEY;
  return process.env.OPENAI_API_KEY;
}

function getProviderEnvModel(provider: AiProvider) {
  if (provider === AiProvider.GEMINI) return process.env.GEMINI_MODEL;
  if (provider === AiProvider.OPENROUTER) return process.env.OPENROUTER_MODEL;
  return process.env.OPENAI_MODEL;
}

export function getEnvAiRuntimeConfig() {
  const provider = envProvider(process.env.AI_PROVIDER);
  const apiKey = process.env.AI_API_KEY || getProviderEnvKey(provider);
  if (!apiKey) return null;

  return {
    provider,
    model: process.env.AI_MODEL || getProviderEnvModel(provider) || providerDefaults[provider].model,
    apiKey,
    source: "env"
  } satisfies AiRuntimeConfig;
}

export async function getSystemAiSetting() {
  const envConfig = getEnvAiRuntimeConfig();

  return prisma.systemAiSetting.upsert({
    where: { id: systemAiSettingId },
    update: {},
    create: {
      id: systemAiSettingId,
      enabled: Boolean(envConfig),
      provider: envConfig?.provider ?? AiProvider.OPENAI,
      model: envConfig?.model ?? providerDefaults.OPENAI.model,
      encryptedKey: envConfig?.apiKey ? encryptSecret(envConfig.apiKey) : null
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

  return getEnvAiRuntimeConfig();
}
