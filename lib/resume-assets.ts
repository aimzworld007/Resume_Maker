import { randomUUID } from "crypto";
import { AssetKind } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { processProfilePhoto } from "@/lib/profile-photo";
import { getPrivateObjectSignedUrl, putPrivateObject } from "@/lib/r2";
import type { ResumeData } from "@/types/resume";

const assetPrefix = "asset:";
const assetRoutePattern = /^\/api\/assets\/([^/?#]+)$/;
const inlinePhotoPattern = /^data:image\/(?:jpeg|png|webp);base64,((?:[a-z0-9+/]{4})*(?:[a-z0-9+/]{2}==|[a-z0-9+/]{3}=)?)$/i;

export function getPhotoAssetId(photo?: string | null) {
  if (!photo) return null;
  if (photo.startsWith(assetPrefix)) {
    return photo.slice(assetPrefix.length) || null;
  }

  const routeMatch = photo.match(assetRoutePattern);
  return routeMatch ? decodeURIComponent(routeMatch[1]) : null;
}

export function getAssetPhotoUrl(assetId: string) {
  return `/api/assets/${encodeURIComponent(assetId)}`;
}

export function getStoredAssetPhotoReference(assetId: string) {
  return `${assetPrefix}${assetId}`;
}

export function isInlineProfilePhoto(photo?: string | null) {
  return Boolean(photo && inlinePhotoPattern.test(photo));
}

export function prepareResumeDataForStorage(data: ResumeData): ResumeData {
  const assetId = getPhotoAssetId(data.personalInfo.photo);
  return {
    ...data,
    personalInfo: {
      ...data.personalInfo,
      photo: assetId ? getStoredAssetPhotoReference(assetId) : ""
    }
  };
}

export function hydrateResumeDataAssets(data: ResumeData): ResumeData {
  const assetId = getPhotoAssetId(data.personalInfo.photo);
  return {
    ...data,
    personalInfo: {
      ...data.personalInfo,
      photo: assetId ? getAssetPhotoUrl(assetId) : ""
    }
  };
}

export async function storeInlineResumePhoto(data: ResumeData, userId: string): Promise<ResumeData> {
  const photo = data.personalInfo.photo;
  const match = photo?.match(inlinePhotoPattern);
  if (!match) return data;

  const input = Buffer.from(match[1], "base64");
  const processed = await processProfilePhoto(input);
  const storageKey = `users/${userId}/profile/${randomUUID()}.webp`;
  await putPrivateObject(storageKey, processed.body, processed.mimeType);

  const asset = await prisma.asset.create({
    data: {
      userId,
      storageKey,
      kind: AssetKind.PROFILE_PHOTO,
      mimeType: processed.mimeType,
      size: processed.body.byteLength,
      width: processed.width,
      height: processed.height
    },
    select: { id: true }
  });

  return {
    ...data,
    personalInfo: {
      ...data.personalInfo,
      photo: getStoredAssetPhotoReference(asset.id)
    }
  };
}

export async function assertResumePhotoOwnership(data: ResumeData, userId: string) {
  const photo = data.personalInfo.photo;
  if (!photo) return;

  const assetId = getPhotoAssetId(photo);
  if (!assetId) {
    throw new Error("Upload the profile photo before saving.");
  }

  const asset = await prisma.asset.findFirst({
    where: {
      id: assetId,
      userId,
      kind: AssetKind.PROFILE_PHOTO,
      deletedAt: null
    },
    select: { id: true }
  });

  if (!asset) {
    throw new Error("The selected profile photo is unavailable.");
  }
}

export async function resolveResumeDataAssetsForPdf(data: ResumeData, userId?: string | null): Promise<ResumeData> {
  if (isInlineProfilePhoto(data.personalInfo.photo)) {
    return data;
  }

  const assetId = getPhotoAssetId(data.personalInfo.photo);
  if (!assetId || !userId) {
    return {
      ...data,
      personalInfo: {
        ...data.personalInfo,
        photo: ""
      }
    };
  }

  const asset = await prisma.asset.findFirst({
    where: {
      id: assetId,
      userId,
      kind: AssetKind.PROFILE_PHOTO,
      deletedAt: null
    },
    select: { storageKey: true }
  });

  return {
    ...data,
    personalInfo: {
      ...data.personalInfo,
      photo: asset ? await getPrivateObjectSignedUrl(asset.storageKey) : ""
    }
  };
}
