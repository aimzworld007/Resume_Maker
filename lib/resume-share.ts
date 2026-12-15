import { z } from "zod";
import { resumeDataSchema, resumeLayoutSchema } from "@/schemas/resume";
import type { ResumeData, ResumeLayout } from "@/types/resume";

export const resumeShareVisibilitySchema = z.object({
  email: z.boolean().default(true),
  phone: z.boolean().default(false),
  location: z.boolean().default(false),
  dateOfBirth: z.boolean().default(false),
  passportNo: z.boolean().default(false),
  emiratesId: z.boolean().default(false),
  references: z.boolean().default(false),
  signatureImage: z.boolean().default(false)
});

export type ResumeShareVisibility = z.infer<typeof resumeShareVisibilitySchema>;

export const defaultResumeShareVisibility: ResumeShareVisibility = {
  email: true,
  phone: false,
  location: false,
  dateOfBirth: false,
  passportNo: false,
  emiratesId: false,
  references: false,
  signatureImage: false
};

const resumeShareSnapshotSchema = z.object({
  version: z.literal(1),
  data: resumeDataSchema,
  visibility: resumeShareVisibilitySchema
});

export type ResumeShareSnapshot = {
  version: 1;
  data: ResumeData;
  visibility: ResumeShareVisibility;
};

export const publishResumeSchema = z.object({
  visibility: resumeShareVisibilitySchema.default(defaultResumeShareVisibility),
  allowDownload: z.boolean().default(true),
  useUsernamePath: z.boolean().default(false),
  customSlug: z.string().trim().toLowerCase().regex(/^[a-z0-9-]{3,80}$/).optional().or(z.literal("")),
  expiresAt: z.string().datetime().nullable().optional()
});

export const updateResumeShareSchema = z.object({
  visibility: resumeShareVisibilitySchema.optional(),
  allowDownload: z.boolean().optional(),
  useUsernamePath: z.boolean().optional(),
  customSlug: z.string().trim().toLowerCase().regex(/^[a-z0-9-]{3,80}$/).optional().or(z.literal("")),
  expiresAt: z.string().datetime().nullable().optional(),
  updateSnapshot: z.boolean().optional(),
  rotate: z.boolean().optional()
});

export function buildResumeShareSnapshot(
  data: ResumeData,
  visibility: ResumeShareVisibility
): ResumeShareSnapshot {
  return {
    version: 1,
    data: sanitizeResumeForSharing(data, visibility),
    visibility
  };
}

export function parseResumeShareSnapshot(snapshot: unknown, layout: unknown) {
  const parsedSnapshot = resumeShareSnapshotSchema.safeParse(snapshot);
  const parsedLayout = resumeLayoutSchema.safeParse(layout);

  if (!parsedSnapshot.success || !parsedLayout.success) {
    return null;
  }

  return {
    data: parsedSnapshot.data.data,
    visibility: parsedSnapshot.data.visibility,
    layout: parsedLayout.data as ResumeLayout
  };
}

export function parseResumeShareVisibility(snapshot: unknown) {
  const parsed = resumeShareSnapshotSchema.safeParse(snapshot);
  return parsed.success ? parsed.data.visibility : defaultResumeShareVisibility;
}

export function isResumeShareAvailable(share: { isActive: boolean; expiresAt: Date | null }) {
  return share.isActive && (!share.expiresAt || share.expiresAt.getTime() > Date.now());
}

function sanitizeResumeForSharing(data: ResumeData, visibility: ResumeShareVisibility): ResumeData {
  return {
    ...data,
    personalInfo: {
      ...data.personalInfo,
      email: visibility.email ? data.personalInfo.email : "",
      phone: visibility.phone ? data.personalInfo.phone : "",
      location: visibility.location ? data.personalInfo.location : ""
    },
    personalDetails: {
      ...data.personalDetails,
      dateOfBirth: visibility.dateOfBirth ? data.personalDetails?.dateOfBirth : "",
      passportNo: visibility.passportNo ? data.personalDetails?.passportNo : "",
      emiratesId: visibility.emiratesId ? data.personalDetails?.emiratesId : ""
    },
    references: visibility.references ? data.references.map((reference) => ({ ...reference })) : [],
    customization: data.customization
      ? {
          ...data.customization,
          signatureImage: visibility.signatureImage ? data.customization.signatureImage : ""
        }
      : undefined
  };
}
