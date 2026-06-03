"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { buildResumeTitle } from "@/lib/resume-title";
import { resumeCreateSchema, resumeUpdateSchema } from "@/schemas/resume";
import { ResumeData } from "@/types/resume";

export async function saveResume(input: unknown) {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Guests can preview and download resumes, but must log in to save.");
  }

  const parsed = resumeCreateSchema.parse(input);
  const template = parsed.templateId
    ? await prisma.template.findUnique({ where: { id: parsed.templateId } })
    : null;

  const resume = await prisma.resume.create({
    data: {
      userId: session.user.id,
      templateId: template?.id ?? null,
      title: buildResumeTitle(parsed.data as ResumeData),
      data: parsed.data,
      versions: {
        create: {
          data: parsed.data,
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
  const resume = await prisma.resume.update({
    where: { id },
    data: {
      ...("data" in parsed && parsed.data ? { title: buildResumeTitle(parsed.data as ResumeData) } : {}),
      ...("templateId" in parsed ? { templateId: parsed.templateId } : {}),
      ...("data" in parsed ? { data: parsed.data } : {}),
      versions: parsed.data
        ? {
            create: {
              data: parsed.data,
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
