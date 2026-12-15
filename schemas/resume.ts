import { z } from "zod";
import { resumeLayoutValues } from "@/types/resume";

const optionalUrl = z
  .string()
  .trim()
  .optional()
  .or(z.literal(""))
  .refine((value) => !value || /^https?:\/\//i.test(value), {
    message: "URL must start with http:// or https://"
  });

const optionalImageData = z.string().max(1_500_000).optional().or(z.literal(""));

const optionalProfilePhoto = z
  .string()
  .max(1_500_000)
  .optional()
  .or(z.literal(""))
  .refine(
    (value) =>
      !value ||
      value.startsWith("asset:") ||
      /^\/api\/assets\/[^/?#]+$/i.test(value) ||
      /^data:image\/(?:jpeg|png|webp);base64,(?:[a-z0-9+/]{4})*(?:[a-z0-9+/]{2}==|[a-z0-9+/]{3}=)?$/i.test(value),
    "Upload the profile photo before saving."
  );

const optionalColor = z
  .string()
  .trim()
  .regex(/^#[0-9a-f]{6}$/i, "Use a hex color like #0f766e")
  .optional()
  .or(z.literal(""));

const resumeFontFamilySchema = z.enum([
  "sans",
  "serif",
  "mono",
  "inter",
  "georgia",
  "garamond",
  "verdana",
  "tahoma",
  "trebuchet",
  "courier"
]);

export const resumeDataSchema = z.object({
  customTitle: z.string().trim().max(120).optional().or(z.literal("")),
  personalInfo: z.object({
    fullName: z.string().trim().min(2).max(120),
    headline: z.string().trim().max(160).optional().or(z.literal("")),
    email: z.string().trim().email(),
    phone: z.string().trim().max(40).optional().or(z.literal("")),
    location: z.string().trim().max(120).optional().or(z.literal("")),
    website: optionalUrl,
    linkedin: optionalUrl,
    github: optionalUrl,
    country: z.string().trim().max(80).optional().or(z.literal("")),
    socialLinks: z.array(z.object({ id: z.string(), type: z.string().trim().max(40), url: z.string().trim().max(300) })).max(8).optional(),
    photo: optionalProfilePhoto
  }),
  customization: z.object({
    accentColor: optionalColor,
    textColor: optionalColor,
    headingColor: optionalColor,
    fontFamily: resumeFontFamilySchema.default("sans"),
    fontWeight: z.enum(["regular", "medium", "bold"]).default("regular"),
    signatureText: z.string().trim().max(120).optional().or(z.literal("")),
    signatureImage: optionalImageData,
    signatureFont: z.enum(["script", "handwriting", "classic", "clean"]).default("script"),
    signatureSize: z.enum(["small", "medium", "large"]).default("small")
  }).optional(),
  personalDetails: z.object({
    nationality: z.string().trim().max(80).optional().or(z.literal("")),
    dateOfBirth: z.string().trim().max(40).optional().or(z.literal("")),
    visaStatus: z.string().trim().max(120).optional().or(z.literal("")),
    drivingLicense: z.string().trim().max(120).optional().or(z.literal("")),
    passportNo: z.string().trim().max(80).optional().or(z.literal("")),
    emiratesId: z.string().trim().max(40).optional().or(z.literal(""))
  }).optional(),
  politicalProfile: z.object({
    fathersName: z.string().trim().max(120).optional().or(z.literal("")),
    mothersName: z.string().trim().max(120).optional().or(z.literal("")),
    district: z.string().trim().max(120).optional().or(z.literal("")),
    upazila: z.string().trim().max(120).optional().or(z.literal("")),
    union: z.string().trim().max(120).optional().or(z.literal("")),
    postOffice: z.string().trim().max(120).optional().or(z.literal("")),
    village: z.string().trim().max(120).optional().or(z.literal("")),
    presentAddress: z.string().trim().max(240).optional().or(z.literal("")),
    partyOrOrganisation: z.string().trim().max(160).optional().or(z.literal("")),
    applyingPosition: z.string().trim().max(160).optional().or(z.literal("")),
    applyingPositionCustom: z.string().trim().max(160).optional().or(z.literal("")),
    constituency: z.string().trim().max(160).optional().or(z.literal("")),
    currentPosition: z.string().trim().max(160).optional().or(z.literal("")),
    personalStatement: z.string().trim().max(1500).optional().or(z.literal("")),
    activities: z.array(
      z.object({
        id: z.string(),
        title: z.string().trim().min(1).max(160),
        organisation: z.string().trim().max(160).optional().or(z.literal("")),
        period: z.string().trim().max(80).optional().or(z.literal("")),
        description: z.string().trim().max(600).optional().or(z.literal(""))
      })
    ).max(20).default([])
  }).optional(),
  summary: z.string().trim().min(20).max(1200),
  experience: z.array(
    z.object({
      id: z.string(),
      company: z.string().trim().min(1).max(120),
      role: z.string().trim().min(1).max(120),
      location: z.string().trim().max(120).optional().or(z.literal("")),
      startDate: z.string().trim().min(1),
      endDate: z.string().trim().optional().or(z.literal("")),
      current: z.boolean().optional(),
      bullets: z.array(z.string().trim().min(1).max(240)).min(1).max(8)
    })
  ),
  education: z.array(
    z.object({
      id: z.string(),
      school: z.string().trim().min(1).max(160),
      degree: z.string().trim().min(1).max(160),
      location: z.string().trim().max(120).optional().or(z.literal("")),
      startDate: z.string().trim().optional().or(z.literal("")),
      endDate: z.string().trim().optional().or(z.literal("")),
      result: z.string().trim().max(20).optional().or(z.literal("")),
      resultTotal: z.string().trim().max(20).optional().or(z.literal("")),
      showResult: z.boolean().optional()
    })
  ),
  skills: z.array(z.string().trim().min(1).max(80)).max(80),
  hobbies: z.array(z.string().trim().min(1).max(80)).max(30).default([]),
  projects: z.array(
    z.object({
      id: z.string(),
      name: z.string().trim().min(1).max(120),
      url: optionalUrl,
      description: z.string().trim().min(1).max(400),
      highlights: z.array(z.string().trim().min(1).max(220)).max(6)
    })
  ),
  certifications: z.array(
    z.object({
      id: z.string(),
      name: z.string().trim().min(1).max(140),
      issuer: z.string().trim().min(1).max(140),
      issuedAt: z.string().trim().optional().or(z.literal(""))
    })
  ),
  languages: z.array(
    z.object({
      id: z.string(),
      name: z.string().trim().min(1).max(80),
      proficiency: z.string().trim().min(1).max(80)
    })
  ),
  references: z.array(
    z.object({
      id: z.string(),
      name: z.string().trim().min(1).max(120),
      relation: z.string().trim().min(1).max(120),
      contact: z.string().trim().min(1).max(160)
    })
  ),
  customSections: z.array(
    z.object({
      id: z.string(),
      title: z.string().trim().min(1).max(120),
      fields: z.array(
        z.object({
          id: z.string(),
          label: z.string().trim().min(1).max(120),
          value: z.string().trim().min(1).max(500)
        })
      ).min(1).max(20)
    })
  ).max(12).default([])
});

export const resumeLayoutSchema = z.enum(resumeLayoutValues);

export const resumeCreateSchema = z.object({
  title: z.string().trim().min(1).max(120),
  templateId: z.preprocess(
    (value) => (value === "" ? null : value),
    z.string().optional().nullable()
  ),
  layout: resumeLayoutSchema.default("modern"),
  data: resumeDataSchema
});

export const resumeUpdateSchema = resumeCreateSchema.partial().extend({
  data: resumeDataSchema.optional()
});

export const aiPromptSchema = z.object({
  prompt: z.string().trim().min(20).max(5000),
  targetRole: z.string().trim().max(160).optional()
});

export const atsSchema = z.object({
  resumeId: z.string().optional(),
  data: resumeDataSchema.optional(),
  jobDescription: z.string().trim().min(20).max(10000)
});

export const coverLetterSchema = z.object({
  resumeId: z.string().optional(),
  data: resumeDataSchema.optional(),
  jobTitle: z.string().trim().min(2).max(160),
  company: z.string().trim().min(1).max(160),
  jobDescription: z.string().trim().max(10000).optional()
});

export const localDraftSchema = z.object({
  localId: z.string().trim().min(1).max(120),
  serverId: z.string().trim().optional().nullable(),
  title: z.string().trim().min(1).max(120),
  templateId: z.string().trim().optional().nullable(),
  layout: resumeLayoutSchema.default("modern"),
  data: resumeDataSchema,
  updatedAt: z.string().datetime().optional()
});

export const localDraftImportSchema = z.object({
  drafts: z.array(z.unknown()).min(1).max(20)
});

export type ResumeFormInput = z.infer<typeof resumeCreateSchema>;
