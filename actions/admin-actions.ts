"use server";

import { AiProvider, UserRole } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { providerDefaults, systemAiSettingId } from "@/lib/ai-settings";
import { getAdminCredentials } from "@/lib/env";
import { prisma } from "@/lib/prisma";
import { encryptSecret } from "@/lib/secret-crypto";

async function requireAdminId() {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== UserRole.ADMIN || session.user.isRevoked) {
    throw new Error("Admin access required.");
  }

  const adminCredentials = getAdminCredentials();
  if (!adminCredentials || session.user.email !== adminCredentials.email) {
    throw new Error("Admin access required.");
  }

  const admin = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { email: true, isRevoked: true }
  });

  if (!admin || admin.email !== adminCredentials.email || admin.isRevoked) {
    throw new Error("Admin access required.");
  }

  return session.user.id;
}

function getUserId(formData: FormData) {
  const userId = formData.get("userId");
  if (typeof userId !== "string" || !userId) {
    throw new Error("User id is required.");
  }

  return userId;
}

function revalidateAdminUsers() {
  revalidatePath("/admin");
  revalidatePath("/admin/users");
}

export async function revokeUserAccess(formData: FormData) {
  const adminId = await requireAdminId();
  const userId = getUserId(formData);

  if (userId === adminId) {
    throw new Error("You cannot revoke your own admin account.");
  }

  await prisma.$transaction([
    prisma.session.deleteMany({ where: { userId } }),
    prisma.user.update({
      where: { id: userId },
      data: {
        isRevoked: true,
        revokedAt: new Date()
      }
    })
  ]);

  revalidateAdminUsers();
}

export async function restoreUserAccess(formData: FormData) {
  await requireAdminId();
  const userId = getUserId(formData);

  await prisma.user.update({
    where: { id: userId },
    data: {
      isRevoked: false,
      revokedAt: null
    }
  });

  revalidateAdminUsers();
}

export async function deleteUserAccount(formData: FormData) {
  const adminId = await requireAdminId();
  const userId = getUserId(formData);

  if (userId === adminId) {
    throw new Error("You cannot delete your own admin account.");
  }

  await prisma.$transaction([
    prisma.session.deleteMany({ where: { userId } }),
    prisma.account.deleteMany({ where: { userId } }),
    prisma.emailChangeToken.deleteMany({ where: { userId } }),
    prisma.userAiCredential.deleteMany({ where: { userId } }),
    prisma.coverLetter.deleteMany({ where: { userId } }),
    prisma.atsReport.deleteMany({ where: { userId } }),
    prisma.resume.deleteMany({ where: { userId } }),
    prisma.payment.deleteMany({ where: { userId } }),
    prisma.subscription.deleteMany({ where: { userId } }),
    prisma.asset.deleteMany({ where: { userId } }),
    prisma.candidateProfile.deleteMany({ where: { userId } }),
    prisma.user.delete({ where: { id: userId } })
  ]);

  revalidateAdminUsers();
}

function getProvider(value: FormDataEntryValue | null) {
  if (value === AiProvider.GEMINI) return AiProvider.GEMINI;
  if (value === AiProvider.OPENROUTER) return AiProvider.OPENROUTER;
  return AiProvider.OPENAI;
}

export async function updateSystemAiSettings(formData: FormData) {
  await requireAdminId();

  const provider = getProvider(formData.get("provider"));
  const modelValue = formData.get("model");
  const apiKeyValue = formData.get("apiKey");
  const clearKey = formData.get("clearKey") === "on";
  const enabled = formData.get("enabled") === "on";
  const model = typeof modelValue === "string" && modelValue.trim()
    ? modelValue.trim()
    : providerDefaults[provider].model;
  const apiKey = typeof apiKeyValue === "string" ? apiKeyValue.trim() : "";

  await prisma.systemAiSetting.upsert({
    where: { id: systemAiSettingId },
    create: {
      id: systemAiSettingId,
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

  revalidatePath("/admin/settings");
}
