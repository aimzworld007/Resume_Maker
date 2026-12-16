"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
// Constants, types and pure helpers of the resume builder (moved from resume-builder.tsx).
import { type TranslationKey, useLanguage } from "@/lib/i18n";
import dynamic from "next/dynamic";
import { ResumeFormInput } from "@/schemas/resume";
import { ResumeData, emptyResumeData } from "@/types/resume";
import { BarChart3, Briefcase, FileSignature, FileText, FileUp, FolderKanban, GraduationCap, HelpCircle, Landmark, LayoutTemplate, Linkedin, ListPlus, Palette, PencilLine, Plus, Type, Users, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import professionPresets from "@/lib/profession-presets.json";
import { type FieldPath } from "react-hook-form";

export function BuilderLoadingText({ messageKey }: { messageKey: TranslationKey }) {
  const { t } = useLanguage();
  return <p className="rounded-md bg-secondary p-3 text-sm text-muted-foreground">{t(messageKey)}</p>;
}

export const AtsPanel = dynamic(() => import("@/components/ats-panel").then((mod) => mod.AtsPanel), {
  ssr: false,
  loading: () => <BuilderLoadingText messageKey="builder.loadingAts" />
});

export const CoverLetterPanel = dynamic(() => import("@/components/cover-letter-panel").then((mod) => mod.CoverLetterPanel), {
  ssr: false,
  loading: () => <BuilderLoadingText messageKey="builder.loadingCoverLetter" />
});

export type BuilderRuntimeConfig = {
  features: {
    ats: boolean;
    coverLetters: boolean;
    guestDrafts: boolean;
    autoImportDrafts: boolean;
  };
  limits: {
    guestDrafts: number;
    freeAtsReports: number;
    freeCoverLetters: number;
    autosaveDebounceMs: number;
  };
};

export type ProfessionPreset = {
  id: string;
  title: string;
  skills: string[];
  summary: string;
};

export const defaultBuilderConfig: BuilderRuntimeConfig = {
  features: {
    ats: true,
    coverLetters: true,
    guestDrafts: true,
    autoImportDrafts: true
  },
  limits: {
    guestDrafts: 5,
    freeAtsReports: 1,
    freeCoverLetters: 1,
    autosaveDebounceMs: 800
  }
};

export const starter: ResumeFormInput = {
  title: "Untitled Resume",
  templateId: undefined,
  layout: "modern",
  data: {
    ...emptyResumeData,
    personalInfo: { fullName: "", email: "" },
    customization: {
      accentColor: "#0f766e",
      textColor: "#111827",
      headingColor: "#334155",
      fontFamily: "sans",
      fontWeight: "regular",
      signatureFont: "script",
      signatureSize: "small"
    },
    summary: "",
    experience: [],
    education: []
  }
};

export const importOptions = [
  {
    id: "linkedin",
    title: "Import LinkedIn CV",
    description: "Upload the PDF resume exported from your LinkedIn profile.",
    accept: ".pdf,application/pdf",
    icon: Linkedin
  },
  {
    id: "word",
    title: "Import Word CV",
    description: "Upload a DOCX resume and we will map the text into editable fields.",
    accept: ".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    icon: FileUp
  },
  {
    id: "file",
    title: "Import PDF or Text",
    description: "Use an existing PDF, TXT, or Markdown CV as your starting point.",
    accept: ".pdf,.txt,.md,application/pdf,text/plain,text/markdown",
    icon: FileText
  }
] as const;

export type ImportSource = (typeof importOptions)[number]["id"];

export const builderSteps = [
  { id: "template", title: "Template", icon: LayoutTemplate, optional: false },
  { id: "start", title: "Start", icon: FileUp, optional: false },
  { id: "profile", title: "Personal Profile", icon: PencilLine, optional: false },
  { id: "political", title: "Political Profile", icon: Landmark, optional: true },
  { id: "details", title: "More details", icon: ListPlus, optional: true },
  { id: "summary", title: "Summary", icon: Type, optional: false },
  { id: "experience", title: "Experience", icon: Briefcase, optional: true },
  { id: "education", title: "Education", icon: GraduationCap, optional: true },
  { id: "projects", title: "Projects", icon: FolderKanban, optional: true },
  { id: "extras", title: "Extras", icon: Users, optional: true },
  { id: "signature", title: "Signature", icon: FileSignature, optional: true },
  { id: "customize", title: "Design", icon: Palette, optional: true },
  { id: "review", title: "Finish", icon: BarChart3, optional: false }
] as const;

export type BuilderStepId = (typeof builderSteps)[number]["id"];

export type AiRewriteSection = "summary" | "experience" | "skills" | "education" | "projects" | "certifications" | "other";

export type StartingPoint = "import" | "profession";

export const countryOptions = ["Bangladesh","India","Pakistan","Nepal","Sri Lanka","Bhutan","Maldives","United Arab Emirates","Saudi Arabia","Qatar","Kuwait","Oman","Bahrain","Malaysia","Singapore","Indonesia","Philippines","Thailand","Vietnam","Myanmar","China","Japan","South Korea","United Kingdom","United States","Canada","Australia","Germany","Italy","Other"];

export const nationalityOptions = ["Bangladeshi","Indian","Pakistani","Nepali","Sri Lankan","Bhutanese","Maldivian","Emirati","Saudi","Qatari","Kuwaiti","Omani","Bahraini","Malaysian","Singaporean","Indonesian","Filipino","Thai","Vietnamese","Myanmar","Chinese","Japanese","South Korean","British","American","Canadian","Australian","German","Italian","Other"];

export const educationPresets = ["PSC", "JSC", "SSC", "HSC", "Diploma", "Honours", "Fazil", "Kamil", "Masters", "MPhil", "PhD", "BBA", "BSc", "BA", "MBA", "Custom"];

export const socialLinkTypes = ["LinkedIn","Facebook","GitHub","Website","WhatsApp","Instagram","X (Twitter)","YouTube","Behance","Portfolio","Other"];

export function dobToInputValue(value?: string) {
  if (!value) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? "" : parsed.toISOString().slice(0, 10);
}

export function dobFromInputValue(value: string) {
  if (!value) return "";
  const parsed = new Date(`${value}T00:00:00`);
  return Number.isNaN(parsed.getTime()) ? value : parsed.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

export function isBuilderStepId(value?: string | null): value is BuilderStepId {
  return builderSteps.some((step) => step.id === value);
}

/** Tinted icon badge shown before a section title. */
export function SectionIcon({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
      <Icon className="h-5 w-5" />
    </span>
  );
}

/** Full-width "+ Add …" button placed under a list, where the new item appears. */
export function AddItemButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <Button
      type="button"
      variant="outline"
      onClick={onClick}
      className="h-11 w-full border-dashed font-semibold text-primary hover:border-primary hover:text-primary"
    >
      <Plus className="h-4 w-4" aria-hidden="true" />
      {children}
    </Button>
  );
}

export function OptionalBadge() {
  const { t } = useLanguage();
  return <span className="rounded-full bg-secondary px-2 py-1 text-[10px] font-medium uppercase tracking-normal text-muted-foreground">{t("builder.optional")}</span>;
}

export function RequiredStar() {
  return <span className="font-bold text-red-600" aria-label="required"> *</span>;
}

export function OptionalNote() {
  const { t } = useLanguage();
  return <p className="text-xs text-muted-foreground">{t("builder.optionalNote")}</p>;
}

export function FieldHelp({ text }: { text: string }) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [shift, setShift] = useState(0);
  const wrapperRef = useRef<HTMLSpanElement>(null);
  const bubbleId = useId();

  useEffect(() => {
    if (!open) return;
    const closeOutside = (event: PointerEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  return (
    <span ref={wrapperRef} className="relative inline-flex shrink-0">
      <button
        type="button"
        className="relative inline-flex h-5 w-5 items-center justify-center rounded-full text-muted-foreground transition-colors before:absolute before:-inset-3 before:content-[''] hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        title={text}
        aria-label={`${t("builder.helpToggle")}: ${text}`}
        aria-expanded={open}
        aria-controls={open ? bubbleId : undefined}
        onClick={() => {
          if (!open) {
            // Measure before the bubble exists (once shown it can widen the page on phones),
            // and nudge it left when the icon sits near the right edge.
            const rect = wrapperRef.current?.getBoundingClientRect();
            const viewportWidth = document.documentElement.clientWidth;
            if (rect) setShift(Math.min(0, viewportWidth - 12 - rect.left - Math.min(288, viewportWidth - 24)));
          }
          setOpen((value) => !value);
        }}
      >
        <HelpCircle className="h-4 w-4" aria-hidden="true" />
      </button>
      {open ? (
        <span
          id={bubbleId}
          role="note"
          style={{ transform: `translateX(${shift}px)` }}
          className="absolute left-0 top-full z-40 mt-2 block w-[min(18rem,calc(100vw-1.5rem))] rounded-xl border bg-card p-3 text-left text-sm font-normal normal-case leading-5 tracking-normal text-card-foreground shadow-lg"
        >
          {text}
        </span>
      ) : null}
    </span>
  );
}

export async function readJsonResponse(response: Response) {
  return response.json().catch(() => null);
}

export function normalizeResumeData(data: ResumeData): ResumeData {
  return {
    ...emptyResumeData,
    ...data,
    customization: {
      accentColor: data.customization?.accentColor ?? "#0f766e",
      textColor: data.customization?.textColor ?? "#111827",
      headingColor: data.customization?.headingColor ?? "#334155",
      fontFamily: data.customization?.fontFamily ?? "sans",
      fontWeight: data.customization?.fontWeight ?? "regular",
      signatureText: data.customization?.signatureText,
      signatureImage: data.customization?.signatureImage,
      signatureFont: data.customization?.signatureFont ?? "script",
      signatureSize: data.customization?.signatureSize ?? "small"
    },
    personalInfo: {
      ...emptyResumeData.personalInfo,
      ...data.personalInfo,
      socialLinks: data.personalInfo?.socialLinks?.length
        ? data.personalInfo.socialLinks
        : [
            data.personalInfo?.linkedin && { id: "social-linkedin", type: "LinkedIn", url: data.personalInfo.linkedin },
            data.personalInfo?.github && { id: "social-github", type: "GitHub", url: data.personalInfo.github },
            data.personalInfo?.website && { id: "social-website", type: "Website", url: data.personalInfo.website }
          ].filter(Boolean) as Array<{ id: string; type: string; url: string }>
    },
    customSections: data.customSections ?? [],
    languages: (data.languages ?? []).map((item) => ({
      ...item,
      proficiency:
        item.proficiency === "Native / Bilingual" ? "Native"
        : item.proficiency === "Professional working" ? "Working Proficiency"
        : item.proficiency === "Beginner" ? "Basic"
        : item.proficiency
    })),
    politicalProfile: { activities: [], ...(data.politicalProfile ?? {}) },
    hobbies: data.hobbies ?? []
  };
}

export function hasText(value?: string | null) {
  return Boolean(value?.trim());
}

export function hasMeaningfulResumeData(data: ResumeData) {
  const personalInfo = data.personalInfo ?? emptyResumeData.personalInfo;
  const personalDetails = data.personalDetails ?? {};
  const hasPersonalInfo = [
    personalInfo.fullName,
    personalInfo.headline,
    personalInfo.email,
    personalInfo.phone,
    personalInfo.location,
    personalInfo.website,
    personalInfo.linkedin,
    personalInfo.github,
    personalInfo.photo
  ].some(hasText);
  const hasPersonalDetails = [
    personalDetails.nationality,
    personalDetails.dateOfBirth,
    personalDetails.visaStatus,
    personalDetails.drivingLicense,
    personalDetails.passportNo,
    personalDetails.emiratesId
  ].some(hasText);
  const hasExperience = (data.experience ?? []).some((item) =>
    [item.role, item.company, item.location, item.startDate, item.endDate, ...(item.bullets ?? [])].some(hasText)
  );
  const hasEducation = (data.education ?? []).some((item) =>
    [item.school, item.degree, item.location, item.startDate, item.endDate].some(hasText)
  );
  const hasProjects = (data.projects ?? []).some((item) => [item.name, item.url, item.description, ...(item.highlights ?? [])].some(hasText));
  const hasCertifications = (data.certifications ?? []).some((item) => [item.name, item.issuer, item.issuedAt].some(hasText));
  const hasLanguages = (data.languages ?? []).some((item) => [item.name, item.proficiency].some(hasText));
  const hasReferences = (data.references ?? []).some((item) => [item.name, item.relation, item.contact].some(hasText));
  const hasCustomSections = (data.customSections ?? []).some((section) =>
    [section.title, ...(section.fields ?? []).flatMap((field) => [field.label, field.value])].some(hasText)
  );
  const politicalProfile = data.politicalProfile ?? { activities: [] };
  const hasPoliticalProfile = [
    politicalProfile.fathersName,
    politicalProfile.mothersName,
    politicalProfile.district,
    politicalProfile.upazila,
    politicalProfile.union,
    politicalProfile.postOffice,
    politicalProfile.village,
    politicalProfile.presentAddress,
    politicalProfile.partyOrOrganisation,
    politicalProfile.applyingPosition,
    politicalProfile.constituency,
    politicalProfile.currentPosition,
    politicalProfile.personalStatement,
    ...(politicalProfile.activities ?? []).flatMap((item) => [item.title, item.organisation, item.period, item.description])
  ].some(hasText);

  return [
    hasPersonalInfo,
    hasPersonalDetails,
    hasText(data.summary),
    (data.skills ?? []).some(hasText),
    (data.hobbies ?? []).some(hasText),
    hasExperience,
    hasEducation,
    hasProjects,
    hasCertifications,
    hasLanguages,
    hasReferences,
    hasCustomSections,
    hasPoliticalProfile
  ].some(Boolean);
}

export function compactOptionalResumeData(data: ResumeData): ResumeData {
  return {
    ...data,
    skills: (data.skills ?? []).map((skill) => skill.trim()).filter(Boolean),
    hobbies: (data.hobbies ?? []).map((hobby) => hobby.trim()).filter(Boolean),
    experience: (data.experience ?? [])
      .map((item) => ({
        ...item,
        bullets: (item.bullets ?? []).map((bullet) => bullet.trim()).filter(Boolean)
      }))
      .filter((item) =>
        [item.role, item.company, item.location, item.startDate, item.endDate, ...(item.bullets ?? [])].some(hasText)
      ),
    education: (data.education ?? []).filter((item) =>
      [item.school, item.degree, item.location, item.startDate, item.endDate].some(hasText)
    ),
    projects: (data.projects ?? [])
      .map((item) => ({
        ...item,
        highlights: (item.highlights ?? []).map((highlight) => highlight.trim()).filter(Boolean)
      }))
      .filter((item) => [item.name, item.url, item.description, ...(item.highlights ?? [])].some(hasText)),
    certifications: (data.certifications ?? []).filter((item) => [item.name, item.issuer, item.issuedAt].some(hasText)),
    languages: (data.languages ?? []).filter((item) => [item.name, item.proficiency].some(hasText)),
    references: (data.references ?? []).filter((item) => [item.name, item.relation, item.contact].some(hasText)),
    politicalProfile: data.politicalProfile
      ? {
          ...data.politicalProfile,
          activities: (data.politicalProfile.activities ?? []).filter((item) =>
            [item.title, item.organisation, item.period, item.description].some(hasText)
          )
        }
      : data.politicalProfile,
    customSections: (data.customSections ?? [])
      .map((section) => ({
        ...section,
        fields: (section.fields ?? []).filter((field) => [field.label, field.value].some(hasText))
      }))
      .filter((section) => [section.title, ...(section.fields ?? []).flatMap((field) => [field.label, field.value])].some(hasText))
  };
}

export const professionOptions = professionPresets.professions as ProfessionPreset[];

export const fontOptions = [
  { id: "sans", title: "Sans", description: "Clean system UI type." },
  { id: "inter", title: "Inter", description: "Modern resume type." },
  { id: "serif", title: "Serif", description: "Formal system serif." },
  { id: "georgia", title: "Georgia", description: "Classic readable serif." },
  { id: "garamond", title: "Garamond", description: "Elegant traditional serif." },
  { id: "verdana", title: "Verdana", description: "Wide readable sans." },
  { id: "tahoma", title: "Tahoma", description: "Compact professional sans." },
  { id: "trebuchet", title: "Trebuchet", description: "Friendly sans style." },
  { id: "mono", title: "Mono", description: "Technical compact type." },
  { id: "courier", title: "Courier", description: "Classic mono type." }
] as const;

export const colorOptions = ["#0f766e", "#1d4ed8", "#7c2d12", "#334155", "#be123c", "#854d0e"];

export const textColorOptions = ["#111827", "#1f2937", "#334155", "#3f3f46", "#292524", "#4c0519"];

export const headingColorOptions = ["#334155", "#0f766e", "#1d4ed8", "#7c2d12", "#be123c", "#111827"];

export const languageOptions = [
  "English",
  "Bangla",
  "Hindi",
  "Urdu",
  "Arabic",
  "Chittagonian",
  "Malayalam",
  "Tamil",
  "Nepali",
  "Spanish",
  "French",
  "German"
];

export const languageProficiencyOptions = [
  "Native",
  "Fluent",
  "Working Proficiency",
  "Conversational",
  "Basic"
];

export const softSkillOptions = [
  "Communication Skills",
  "Teamwork",
  "Leadership",
  "Problem Solving",
  "Time Management",
  "Adaptability",
  "Work Under Pressure",
  "Attention to Detail",
  "Customer Service",
  "Positive Attitude",
  "Hardworking",
  "Honesty & Integrity",
  "Self-Motivated",
  "Quick Learner",
  "Patience",
  "Conflict Resolution",
  "Decision Making",
  "Multitasking",
  "Organizational Skills",
  "Interpersonal Skills",
  "Responsibility",
  "Discipline & Punctuality",
  "Safety Awareness",
  "Work Ethics"
];

export const skillPresetGroups = [
  { id: "general", title: "Soft Skills", skills: ["Communication Skills", "Teamwork", "Leadership", "Problem Solving", "Time Management", "Adaptability", "Work Under Pressure", "Attention to Detail", "Positive Attitude", "Hardworking", "Honesty & Integrity", "Quick Learner"] },
  { id: "office", title: "Office & Administration", skills: ["MS Office", "Data Entry", "Document Management", "Email Communication"] },
  { id: "customer", title: "Customer Service & Sales", skills: ["Customer Service", "Sales", "Cash Handling", "Complaint Resolution"] },
  { id: "logistics", title: "Driving & Logistics", skills: ["Safe Driving", "Route Planning", "Delivery Management", "Vehicle Inspection"] },
  { id: "trades", title: "Technical & Trades", skills: ["Equipment Maintenance", "Safety Compliance", "Troubleshooting", "Quality Control"] },
  { id: "digital", title: "Digital & Computer", skills: ["Computer Literacy", "Internet Research", "Social Media", "Typing"] }
];

export const hobbyOptions = [
  "Reading",
  "Traveling",
  "Sports",
  "Fitness",
  "Volunteering",
  "Photography",
  "Cooking",
  "Music",
  "Technology",
  "Gardening",
  "Art",
  "Writing"
];

export const quickSelectClass =
  "flex h-10 w-full rounded-md border border-input max-md:h-11 bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export const fontWeightOptions = [
  { id: "regular", title: "Regular" },
  { id: "medium", title: "Medium" },
  { id: "bold", title: "Bold" }
] as const;

export const signatureFontOptions = [
  { id: "script", title: "Elegant Script", fontFamily: '"Segoe Script", "Brush Script MT", cursive' },
  { id: "handwriting", title: "Handwritten", fontFamily: '"Lucida Handwriting", "Apple Chancery", cursive' },
  { id: "classic", title: "Classic Serif", fontFamily: 'Georgia, "Times New Roman", serif' },
  { id: "clean", title: "Clean Italic", fontFamily: 'Arial, Helvetica, sans-serif' }
] as const;

export const signatureSizeOptions = [
  { id: "small", title: "Small" },
  { id: "medium", title: "Medium" },
  { id: "large", title: "Large" }
] as const;

export const requiredStepFields: Record<BuilderStepId, Array<FieldPath<ResumeFormInput>>> = {
  start: [],
  profile: ["data.personalInfo.fullName", "data.personalInfo.email"],
  details: [],
  political: [],
  summary: ["data.summary"],
  experience: ["data.experience"],
  education: ["data.education"],
  projects: [],
  extras: [],
  template: [],
  signature: [],
  customize: [],
  review: []
};
