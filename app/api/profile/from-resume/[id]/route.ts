import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  assertResumePhotoOwnership,
  getPhotoAssetId,
  hydrateResumeDataAssets,
  prepareResumeDataForStorage
} from "@/lib/resume-assets";
import { resumeDataSchema } from "@/schemas/resume";

export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { id } = await params;
  const resume = await prisma.resume.findFirst({
    where: { id, userId: session.user.id, isArchived: false },
    select: { data: true }
  });
  if (!resume) {
    return NextResponse.json({ error: "Resume not found." }, { status: 404 });
  }

  const parsed = resumeDataSchema.safeParse(resume.data);
  if (!parsed.success) {
    return NextResponse.json({ error: "This resume contains invalid data and cannot update your profile." }, { status: 422 });
  }

  try {
    await assertResumePhotoOwnership(parsed.data, session.user.id);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Invalid profile photo." }, { status: 400 });
  }

  const storedData = prepareResumeDataForStorage(parsed.data);
  const photoAssetId = getPhotoAssetId(storedData.personalInfo.photo);
  const profile = await prisma.$transaction(async (transaction) => {
    const savedProfile = await transaction.candidateProfile.upsert({
      where: { userId: session.user.id },
      create: {
        userId: session.user.id,
        data: storedData,
        photoAssetId
      },
      update: {
        data: storedData,
        photoAssetId
      }
    });
    return savedProfile;
  });

  return NextResponse.json({
    profile: {
      ...profile,
      data: hydrateResumeDataAssets(storedData)
    }
  });
}
