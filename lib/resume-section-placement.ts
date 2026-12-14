import type { ResumeLayout } from "@/types/resume";

export type ResumeSectionKey =
  | "contact"
  | "summary"
  | "experience"
  | "education"
  | "skills"
  | "hobbies"
  | "projects"
  | "certifications"
  | "languages"
  | "personalDetails"
  | "customSections"
  | "signature"
  | "references";

export type ResumeSectionPlacement = "main" | "sidebar";

const sidebarLayouts = new Set<ResumeLayout>([
  "compact",
  "corporate",
  "executive",
  "uae-gulf",
  "docx-minimalist",
  "docx-executive",
  "docx-professional",
  "docx-elon",
  "docx-fresher",
  "docx-modern",
  "docx-pro",
  "3d-template",
  "premium-baxter",
  "premium-taylor-mono",
  "premium-taylor-teal",
  "political"
]);

const defaultTwoColumnPlacement: Record<ResumeSectionKey, ResumeSectionPlacement> = {
  contact: "sidebar",
  summary: "main",
  experience: "main",
  education: "main",
  skills: "sidebar",
  hobbies: "sidebar",
  projects: "main",
  certifications: "main",
  languages: "sidebar",
  personalDetails: "sidebar",
  customSections: "main",
  signature: "sidebar",
  references: "sidebar"
};

export function getResumeSectionPlacement(
  layout: ResumeLayout,
  section: ResumeSectionKey,
  overrides: Partial<Record<ResumeSectionKey, ResumeSectionPlacement>> = {}
): ResumeSectionPlacement {
  if (overrides[section]) return overrides[section];

  if (!sidebarLayouts.has(layout)) return "main";

  return defaultTwoColumnPlacement[section];
}

export function isResumeSectionInPlacement(
  layout: ResumeLayout,
  section: ResumeSectionKey,
  placement: ResumeSectionPlacement,
  overrides?: Partial<Record<ResumeSectionKey, ResumeSectionPlacement>>
) {
  return getResumeSectionPlacement(layout, section, overrides) === placement;
}
