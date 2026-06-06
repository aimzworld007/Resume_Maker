"use server";

import { AiProvider } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { providerDefaults } from "@/lib/ai-settings";
import { prisma } from "@/lib/prisma";
import { encryptSecret } from "@/lib/secret-crypto";

function getProvider(value: FormDataEntryValue | null) {
  if (value === AiProvider.GEMINI) return AiProvider.GEMINI;
  if (value === AiProvider.OPENROUTER) return AiProvider.OPENROUTER;
  return AiProvider.OPENAI;
}

export async function updateUserAiSettings(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id || session.user.isRevoked) {
    redirect("/login?callbackUrl=/settings/ai");
  }

  const provider = getProvider(formData.get("provider"));
  const enabled = formData.get("enabled") === "on";
  const modelValue = formData.get("model");
  const apiKeyValue = formData.get("apiKey");
  const clearKey = formData.get("clearKey") === "on";
  const model = typeof modelValue === "string" && modelValue.trim()
    ? modelValue.trim()
    : providerDefaults[provider].model;
  const apiKey = typeof apiKeyValue === "string" ? apiKeyValue.trim() : "";

  await prisma.userAiCredential.upsert({
    where: { userId: session.user.id },
    create: {
      userId: session.user.id,
      enabled,
      provider,
      model,
      encryptedKey: apiKey ? encryptSecret(apiKey) : null
    },
    update: {
      enabled,
      provider,
      model,
      ...(apiKey ? { encryptedKey: encryptSecret(apiKey) } : clearKey ? { encryptedKey: null } : {})
    }
  });

  revalidatePath("/settings/ai");
}
