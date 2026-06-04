"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { assertResumePhotoOwnership, prepareResumeDataForStorage } from "@/lib/resume-assets";
import { buildResumeTitle } from "@/lib/resume-title";
import { resumeCreateSchema, resumeUpdateSchema } from "@/schemas/resume";
import { ResumeData } from "@/types/resume";

export async function saveResume(input: unknown) {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Guests can preview and download resumes, but must log in to save.");
  }

  const parsed = resumeCreateSchema.parse(input);
  await assertResumePhotoOwnership(parsed.data, session.user.id);
  const storedData = prepareResumeDataForStorage(parsed.data);
  const template = parsed.templateId
    ? await prisma.template.findUnique({ where: { id: parsed.templateId } })
    : null;

  const resume = await prisma.resume.create({
    data: {
      userId: session.user.id,
      templateId: template?.id ?? null,
      title: buildResumeTitle(storedData as ResumeData),
      data: storedData,
      versions: {
        create: {
          data: storedData,
          note: "Initial version"
        }
      }
    }
  });

  revalidatePath("/dashboard");
  return resume;
}

export async function updateResume(id: string, input: unknown) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Authentication required.");

  const existing = await prisma.resume.findFirst({
    where: { id, userId: session.user.id }
  });

  if (!existing) throw new Error("Resume not found.");

  const parsed = resumeUpdateSchema.parse(input);
  if (parsed.data) {
    await assertResumePhotoOwnership(parsed.data, session.user.id);
  }
  const storedData = parsed.data ? prepareResumeDataForStorage(parsed.data) : undefined;
  const resume = await prisma.resume.update({
    where: { id },
    data: {
      ...(storedData ? { title: buildResumeTitle(storedData as ResumeData) } : {}),
      ...("templateId" in parsed ? { templateId: parsed.templateId } : {}),
      ...("data" in parsed ? { data: storedData } : {}),
      versions: storedData
        ? {
            create: {
              data: storedData,
              note: "Manual edit"
            }
          }
        : undefined
    }
  });

  revalidatePath("/dashboard");
  revalidatePath(`/builder/${id}`);
  return resume;
}
