import { randomUUID } from "crypto";
import { AssetKind } from "@prisma/client";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { deletePrivateObject, putPrivateObject } from "@/lib/r2";
import { processProfilePhoto } from "@/lib/profile-photo";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";
import {
  getAssetPhotoUrl,
  getStoredAssetPhotoReference,
  prepareResumeDataForStorage
} from "@/lib/resume-assets";
import { resumeDataSchema } from "@/schemas/resume";

export const runtime = "nodejs";

const maxUploadBytes = 8_000_000;

async function removeObjects(storageKeys: string[]) {
  await Promise.allSettled(storageKeys.map((storageKey) => deletePrivateObject(storageKey)));
}

export async function PUT(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const limit = rateLimit(`profile-photo:upload:${session.user.id}`, 20, 60_000);
  if (!limit.ok) {
    return NextResponse.json({ error: "Too many profile photo uploads. Try again shortly." }, { status: 429 });
  }

  const formData = await request.formData().catch(() => null);
  const file = formData?.get("photo");
  if (!(file instanceof File) || file.size === 0 || file.size > maxUploadBytes) {
    return NextResponse.json({ error: "Use a JPG, PNG, or WebP image under 8 MB." }, { status: 400 });
  }

  let processed;
  try {
    processed = await processProfilePhoto(Buffer.from(await file.arrayBuffer()));
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to process this profile photo." },
      { status: 400 }
    );
  }

  const userId = session.user.id;
  const storageKey = `users/${userId}/profile/${randomUUID()}.webp`;

  try {
    await putPrivateObject(storageKey, processed.body, processed.mimeType);
  } catch {
    return NextResponse.json({ error: "Unable to store the profile photo." }, { status: 503 });
  }

  const profile = await prisma.candidateProfile.findUnique({ where: { userId } });
  const parsedProfileData = profile ? resumeDataSchema.safeParse(profile.data) : null;

  try {
    const asset = await prisma.$transaction(async (transaction) => {
      const createdAsset = await transaction.asset.create({
        data: {
          userId,
          storageKey,
          kind: AssetKind.PROFILE_PHOTO,
          mimeType: processed.mimeType,
          size: processed.body.byteLength,
          width: processed.width,
          height: processed.height
        }
      });

      if (profile && parsedProfileData?.success) {
        await transaction.candidateProfile.update({
          where: { userId },
          data: {
            photoAssetId: createdAsset.id,
            data: prepareResumeDataForStorage({
              ...parsedProfileData.data,
              personalInfo: {
                ...parsedProfileData.data.personalInfo,
                photo: getStoredAssetPhotoReference(createdAsset.id)
              }
            })
          }
        });
      }

      return createdAsset;
    });

    return NextResponse.json({
      asset: {
        id: asset.id,
        mimeType: asset.mimeType,
        size: asset.size,
        width: asset.width,
        height: asset.height
      },
      photo: getAssetPhotoUrl(asset.id)
    });
  } catch {
    await removeObjects([storageKey]);
    return NextResponse.json({ error: "Unable to save the profile photo." }, { status: 500 });
  }
}

export async function DELETE() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const userId = session.user.id;
  const [profile, latestAsset] = await Promise.all([
    prisma.candidateProfile.findUnique({ where: { userId } }),
    prisma.asset.findFirst({
      where: { userId, kind: AssetKind.PROFILE_PHOTO, deletedAt: null },
      orderBy: { createdAt: "desc" },
      select: { id: true, storageKey: true }
    })
  ]);
  const currentAssetId = profile?.photoAssetId ?? latestAsset?.id ?? null;
  const assets = currentAssetId
    ? await prisma.asset.findMany({
        where: { id: currentAssetId, userId, kind: AssetKind.PROFILE_PHOTO, deletedAt: null },
        select: { id: true, storageKey: true }
      })
    : [];
  const parsedProfileData = profile ? resumeDataSchema.safeParse(profile.data) : null;

  await prisma.$transaction(async (transaction) => {
    await transaction.asset.updateMany({
      where: { id: { in: assets.map((asset) => asset.id) }, userId, deletedAt: null },
      data: { deletedAt: new Date() }
    });

    if (profile) {
      await transaction.candidateProfile.update({
        where: { userId },
        data: {
          photoAssetId: null,
          ...(parsedProfileData?.success
            ? {
                data: prepareResumeDataForStorage({
                  ...parsedProfileData.data,
                  personalInfo: {
                    ...parsedProfileData.data.personalInfo,
                    photo: ""
                  }
                })
              }
            : {})
        }
      });
    }
  });

  await removeObjects(assets.map((asset) => asset.storageKey));
  return NextResponse.json({ ok: true });
}
