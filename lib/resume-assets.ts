import { AssetKind } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getPrivateObjectSignedUrl } from "@/lib/r2";
import type { ResumeData } from "@/types/resume";

const assetPrefix = "asset:";
const assetRoutePattern = /^\/api\/assets\/([^/?#]+)$/;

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
