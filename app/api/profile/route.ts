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

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const profile = await prisma.candidateProfile.findUnique({
    where: { userId: session.user.id }
  });

  if (!profile) {
    return NextResponse.json({ profile: null });
  }

  const parsed = resumeDataSchema.safeParse(profile.data);
  return NextResponse.json({
    profile: {
      ...profile,
      data: parsed.success ? hydrateResumeDataAssets(parsed.data) : profile.data
    }
  });
}

export async function PUT(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const parsed = resumeDataSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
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
