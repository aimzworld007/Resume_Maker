"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, useTransition, type FormEvent } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  BarChart3,
  Briefcase,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  FileSignature,
  FileText,
  FileUp,
  FolderKanban,
  GraduationCap,
  HelpCircle,
  ImagePlus,
  LayoutTemplate,
  Linkedin,
  Loader2,
  LogIn,
  ListPlus,
  Palette,
  PencilLine,
  Save,
  ShieldCheck,
  Type,
  Users,
  UserPlus,
  Wand2,
  X, Landmark, Maximize2, Printer, ZoomIn, ZoomOut, Lightbulb, UserRound } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useFieldArray, useForm, useWatch, type FieldPath } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { AiEnhancementPanel } from "@/components/ai-enhancement-panel";
import { ProfilePhotoCropDialog } from "@/components/profile-photo-crop-dialog";
import { PdfThankYouDialog } from "@/components/pdf-thank-you-dialog";
import { ResumePreview } from "@/components/resume-preview";
import { ScaledResumePage } from "@/components/scaled-resume-page";
import { TemplateCarousel } from "@/components/template-carousel";
import { BuilderMobileProgress } from "@/components/builder/builder-mobile-progress";
import { CvTitleCard } from "@/components/builder/cv-title-card";
import { StartStepMobile } from "@/components/builder/start-step-mobile";
import { resumeCreateSchema, ResumeFormInput } from "@/schemas/resume";
import { emptyResumeData, ResumeData, ResumeLayout, TemplateSummary } from "@/types/resume";
import { cn } from "@/lib/utils";
import { getLayoutForTemplate } from "@/lib/template-layout";
import { getActiveDraft, upsertLocalDraft } from "@/lib/resume-drafts";
import { buildResumePdfFilename, buildResumeTitle } from "@/lib/resume-title";
import { johnDoeResumeData } from "@/lib/sample-resume";
import professionPresets from "@/lib/profession-presets.json";
import { useLanguage, type TranslationKey } from "@/lib/i18n";
import { displayPoliticalPosition, politicalPositions, translatePoliticalPosition } from "@/lib/political-positions";
import { trackEvent } from "@/lib/track-event";

function BuilderLoadingText({ messageKey }: { messageKey: TranslationKey }) {
  const { t } = useLanguage();
  return <p className="rounded-md bg-secondary p-3 text-sm text-muted-foreground">{t(messageKey)}</p>;
}

const AtsPanel = dynamic(() => import("@/components/ats-panel").then((mod) => mod.AtsPanel), {
  ssr: false,
  loading: () => <BuilderLoadingText messageKey="builder.loadingAts" />
});

const CoverLetterPanel = dynamic(() => import("@/components/cover-letter-panel").then((mod) => mod.CoverLetterPanel), {
  ssr: false,
  loading: () => <BuilderLoadingText messageKey="builder.loadingCoverLetter" />
});

type BuilderRuntimeConfig = {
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

type ProfessionPreset = {
  id: string;
  title: string;
  skills: string[];
  summary: string;
};

const defaultBuilderConfig: BuilderRuntimeConfig = {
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

const starter: ResumeFormInput = {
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

const importOptions = [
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

type ImportSource = (typeof importOptions)[number]["id"];

const builderSteps = [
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

type BuilderStepId = (typeof builderSteps)[number]["id"];
type AiRewriteSection = "summary" | "experience" | "skills" | "education" | "projects" | "certifications" | "other";
type StartingPoint = "import" | "profession";

const countryOptions = ["Bangladesh","India","Pakistan","Nepal","Sri Lanka","Bhutan","Maldives","United Arab Emirates","Saudi Arabia","Qatar","Kuwait","Oman","Bahrain","Malaysia","Singapore","Indonesia","Philippines","Thailand","Vietnam","Myanmar","China","Japan","South Korea","United Kingdom","United States","Canada","Australia","Germany","Italy","Other"];
const nationalityOptions = ["Bangladeshi","Indian","Pakistani","Nepali","Sri Lankan","Bhutanese","Maldivian","Emirati","Saudi","Qatari","Kuwaiti","Omani","Bahraini","Malaysian","Singaporean","Indonesian","Filipino","Thai","Vietnamese","Myanmar","Chinese","Japanese","South Korean","British","American","Canadian","Australian","German","Italian","Other"];

const educationPresets = ["PSC", "JSC", "SSC", "HSC", "Diploma", "Honours", "Fazil", "Kamil", "Masters", "MPhil", "PhD", "BBA", "BSc", "BA", "MBA", "Custom"];
const socialLinkTypes = ["LinkedIn","Facebook","GitHub","Website","WhatsApp","Instagram","X (Twitter)","YouTube","Behance","Portfolio","Other"];

function dobToInputValue(value?: string) {
  if (!value) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? "" : parsed.toISOString().slice(0, 10);
}
function dobFromInputValue(value: string) {
  if (!value) return "";
  const parsed = new Date(`${value}T00:00:00`);
  return Number.isNaN(parsed.getTime()) ? value : parsed.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

function isBuilderStepId(value?: string | null): value is BuilderStepId {
  return builderSteps.some((step) => step.id === value);
}

function OptionalBadge() {
  const { t } = useLanguage();
  return <span className="rounded-full bg-secondary px-2 py-1 text-[10px] font-medium uppercase tracking-normal text-muted-foreground">{t("builder.optional")}</span>;
}

function RequiredStar() {
  return <span className="font-bold text-red-600" aria-label="required"> *</span>;
}

function OptionalNote() {
  const { t } = useLanguage();
  return <p className="text-xs text-muted-foreground">{t("builder.optionalNote")}</p>;
}

function FieldHelp({ text }: { text: string }) {
  return (
    <span
      className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      title={text}
      aria-label={text}
      tabIndex={0}
    >
      <HelpCircle className="h-4 w-4" />
    </span>
  );
}

async function readJsonResponse(response: Response) {
  return response.json().catch(() => null);
}

function normalizeResumeData(data: ResumeData): ResumeData {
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

function hasText(value?: string | null) {
  return Boolean(value?.trim());
}

function hasMeaningfulResumeData(data: ResumeData) {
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

function compactOptionalResumeData(data: ResumeData): ResumeData {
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

const professionOptions = professionPresets.professions as ProfessionPreset[];

const fontOptions = [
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

const colorOptions = ["#0f766e", "#1d4ed8", "#7c2d12", "#334155", "#be123c", "#854d0e"];

const textColorOptions = ["#111827", "#1f2937", "#334155", "#3f3f46", "#292524", "#4c0519"];

const headingColorOptions = ["#334155", "#0f766e", "#1d4ed8", "#7c2d12", "#be123c", "#111827"];

const languageOptions = [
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

const languageProficiencyOptions = [
  "Native",
  "Fluent",
  "Working Proficiency",
  "Conversational",
  "Basic"
];

const softSkillOptions = [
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

const skillPresetGroups = [
  { id: "general", title: "Soft Skills", skills: ["Communication Skills", "Teamwork", "Leadership", "Problem Solving", "Time Management", "Adaptability", "Work Under Pressure", "Attention to Detail", "Positive Attitude", "Hardworking", "Honesty & Integrity", "Quick Learner"] },
  { id: "office", title: "Office & Administration", skills: ["MS Office", "Data Entry", "Document Management", "Email Communication"] },
  { id: "customer", title: "Customer Service & Sales", skills: ["Customer Service", "Sales", "Cash Handling", "Complaint Resolution"] },
  { id: "logistics", title: "Driving & Logistics", skills: ["Safe Driving", "Route Planning", "Delivery Management", "Vehicle Inspection"] },
  { id: "trades", title: "Technical & Trades", skills: ["Equipment Maintenance", "Safety Compliance", "Troubleshooting", "Quality Control"] },
  { id: "digital", title: "Digital & Computer", skills: ["Computer Literacy", "Internet Research", "Social Media", "Typing"] }
];

const hobbyOptions = [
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

const quickSelectClass =
  "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

const fontWeightOptions = [
  { id: "regular", title: "Regular" },
  { id: "medium", title: "Medium" },
  { id: "bold", title: "Bold" }
] as const;

const signatureFontOptions = [
  { id: "script", title: "Elegant Script", fontFamily: '"Segoe Script", "Brush Script MT", cursive' },
  { id: "handwriting", title: "Handwritten", fontFamily: '"Lucida Handwriting", "Apple Chancery", cursive' },
  { id: "classic", title: "Classic Serif", fontFamily: 'Georgia, "Times New Roman", serif' },
  { id: "clean", title: "Clean Italic", fontFamily: 'Arial, Helvetica, sans-serif' }
] as const;

const signatureSizeOptions = [
  { id: "small", title: "Small" },
  { id: "medium", title: "Medium" },
  { id: "large", title: "Large" }
] as const;

const requiredStepFields: Record<BuilderStepId, Array<FieldPath<ResumeFormInput>>> = {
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

export function ResumeBuilder({
  templates,
  canSave,
  initialValues = starter,
  initialTemplateId,
  initialStep,
  resumeId,
  saveMode = "resume",
  aiEnabled = false,
  runtimeConfig = defaultBuilderConfig
}: {
  templates: TemplateSummary[];
  canSave: boolean;
  initialValues?: ResumeFormInput;
  initialTemplateId?: string;
  initialStep?: string;
  resumeId?: string;
  saveMode?: "resume" | "profile";
  aiEnabled?: boolean;
  runtimeConfig?: BuilderRuntimeConfig;
}) {
  const router = useRouter();
  const { t } = useLanguage();
  const normalizedInitialData = normalizeResumeData(initialValues.data as ResumeData);
  const initialSelectedTemplateId = initialTemplateId ?? initialValues.templateId ?? templates[0]?.id;
  const [message, setMessage] = useState("");
  const [aiFieldError, setAiFieldError] = useState("");
  const [aiFieldPending, setAiFieldPending] = useState("");
  const [currentStep, setCurrentStep] = useState<BuilderStepId>(() =>
    isBuilderStepId(initialStep) ? initialStep : resumeId || saveMode === "profile" ? "profile" : "template"
  );
  const [startingPoint, setStartingPoint] = useState<StartingPoint | null>(null);
  const [selectedProfessionId, setSelectedProfessionId] = useState("");
  const [photoCropSource, setPhotoCropSource] = useState("");
  const [isPhotoCropOpen, setIsPhotoCropOpen] = useState(false);
  const [isPdfThankYouOpen, setIsPdfThankYouOpen] = useState(false);
  const [isAccountReminderOpen, setIsAccountReminderOpen] = useState(false);
  const [hasShownAccountReminder, setHasShownAccountReminder] = useState(false);
  const [isLinkedinHelpOpen, setIsLinkedinHelpOpen] = useState(false);
  const [importSource, setImportSource] = useState<ImportSource | null>(null);
  const [importError, setImportError] = useState("");
  const [layout, setLayout] = useState<ResumeLayout>(() => {
    // A template chosen in the URL (?template=) decides the layout; otherwise keep the saved one.
    const urlTemplate = initialTemplateId ? templates.find((item) => item.id === initialTemplateId) : undefined;
    if (urlTemplate) return getLayoutForTemplate(urlTemplate.slug);
    const template = templates.find((item) => item.id === initialSelectedTemplateId);
    return initialValues.layout ?? getLayoutForTemplate(template?.slug);
  });
  const localDraftIdRef = useRef<string | null>(null);
  const localDraftServerIdRef = useRef<string | null>(null);
  const serverAutosaveIdRef = useRef<string | null>(resumeId ?? null);
  const serverAutosaveBodyRef = useRef<string>("");
  const serverAutosaveInFlightRef = useRef(false);
  const serverAutosaveUrlSyncedRef = useRef(Boolean(resumeId));
  const [isPending, startTransition] = useTransition();
  const defaultValues = {
    ...initialValues,
    templateId: initialSelectedTemplateId,
    layout,
    data: normalizedInitialData
  };
  const form = useForm<ResumeFormInput>({
    resolver: zodResolver(resumeCreateSchema),
    defaultValues
  });
  const experienceFields = useFieldArray({ control: form.control, name: "data.experience" });
  const educationFields = useFieldArray({ control: form.control, name: "data.education" });
  const certificationFields = useFieldArray({ control: form.control, name: "data.certifications" });
  const projectFields = useFieldArray({ control: form.control, name: "data.projects" });
  const languageFields = useFieldArray({ control: form.control, name: "data.languages" });
  const referenceFields = useFieldArray({ control: form.control, name: "data.references" });
  const customSectionFields = useFieldArray({ control: form.control, name: "data.customSections" });
  const politicalActivityFields = useFieldArray({ control: form.control, name: "data.politicalProfile.activities" });
  const socialLinkFields = useFieldArray({ control: form.control, name: "data.personalInfo.socialLinks" });
  const [showPassport, setShowPassport] = useState(Boolean(initialValues.data.personalDetails?.passportNo));
  const [showDrivingLicense, setShowDrivingLicense] = useState(Boolean(initialValues.data.personalDetails?.drivingLicense));
  const [showEmiratesId, setShowEmiratesId] = useState(Boolean(initialValues.data.personalDetails?.emiratesId));
  const [customizeChoice, setCustomizeChoice] = useState<"yes" | "no" | null>(null);
  const [missingFields, setMissingFields] = useState<string[]>([]);
  const [sendCvChoice, setSendCvChoice] = useState<"yes" | "no" | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewZoom, setPreviewZoom] = useState(100);
  const [dialogZoom, setDialogZoom] = useState(1);
  const [autosaveStatus, setAutosaveStatus] = useState<"saved" | "saving" | "error">("saved");
  const [shareUrl, setShareUrl] = useState("");
  const [isPublishingShare, setIsPublishingShare] = useState(false);

  const data = useWatch({ control: form.control, name: "data" });
  const title = useWatch({ control: form.control, name: "title" });
  const templateId = useWatch({ control: form.control, name: "templateId" });
  const [previewData, setPreviewData] = useState<ResumeData>(defaultValues.data as ResumeData);
  const photo = useWatch({ control: form.control, name: "data.personalInfo.photo" });
  const signatureImage = useWatch({ control: form.control, name: "data.customization.signatureImage" });
  const accentColor = useWatch({ control: form.control, name: "data.customization.accentColor" });
  const textColor = useWatch({ control: form.control, name: "data.customization.textColor" });
  const headingColor = useWatch({ control: form.control, name: "data.customization.headingColor" });
  const fontFamily = useWatch({ control: form.control, name: "data.customization.fontFamily" });
  const fontWeight = useWatch({ control: form.control, name: "data.customization.fontWeight" });
  const signatureFont = useWatch({ control: form.control, name: "data.customization.signatureFont" });
  const signatureSize = useWatch({ control: form.control, name: "data.customization.signatureSize" });
  const customSections = useWatch({ control: form.control, name: "data.customSections" }) ?? [];
  const generatedTitle = buildResumeTitle(data as ResumeData);
  const selectedTemplateId =
    templateId ??
    templates.find((template) => getLayoutForTemplate(template.slug) === layout)?.id ??
    templates[0]?.id ??
    "";
  const selectedTemplate = templates.find((template) => template.id === selectedTemplateId);

  const saveCurrentLocalDraft = useCallback(() => {
    if (saveMode === "profile" || !runtimeConfig.features.guestDrafts) return null;

    const values = form.getValues();
    const serverId = serverAutosaveIdRef.current ?? localDraftServerIdRef.current;
    const saved = upsertLocalDraft(
      {
        localId: localDraftIdRef.current ?? undefined,
        title: buildResumeTitle(values.data as ResumeData),
        templateId: values.templateId,
        layout,
        data: values.data as ResumeData,
        serverId,
        lastSyncedAt: serverId ? new Date().toISOString() : null,
        syncStatus: serverId ? "synced" : "local"
      },
      runtimeConfig.limits.guestDrafts
    );

    if (saved) {
      localDraftIdRef.current = saved.localId;
    }

    return saved;
  }, [form, layout, runtimeConfig.features.guestDrafts, runtimeConfig.limits.guestDrafts, saveMode]);

  useEffect(() => {
    function syncStepFromUrl() {
      const step = new URLSearchParams(window.location.search).get("step");
      if (isBuilderStepId(step)) {
        setCurrentStep(step);
      }
    }

    const url = new URL(window.location.href);
    if (!isBuilderStepId(url.searchParams.get("step"))) {
      url.searchParams.set("step", currentStep);
      window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
    }

    window.addEventListener("popstate", syncStepFromUrl);
    return () => window.removeEventListener("popstate", syncStepFromUrl);
  }, [currentStep]);

  useEffect(() => {
    if (resumeId || saveMode === "profile" || !runtimeConfig.features.guestDrafts) return;

    const draft = getActiveDraft();
    if (!draft) return;

    const draftData = normalizeResumeData(draft.data);
    if (!hasMeaningfulResumeData(draftData)) return;

    localDraftIdRef.current = draft.localId;
    localDraftServerIdRef.current = draft.serverId ?? null;
    form.reset({
      title: draft.title,
      templateId: draft.templateId,
      layout: draft.layout,
      data: draftData
    });
    setLayout(draft.layout);
    setPreviewData(draftData);
    setMessage(draft.serverId ? t("builder.msg.syncedDraftRestored") : t("builder.msg.localDraftRestored"));
  }, [form, resumeId, runtimeConfig.features.guestDrafts, saveMode]);

  useEffect(() => {
    if (!resumeId) return;

    serverAutosaveIdRef.current = resumeId;
    localDraftServerIdRef.current = resumeId;
    serverAutosaveUrlSyncedRef.current = true;
  }, [resumeId]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setPreviewData(data as ResumeData);
      form.setValue("title", buildResumeTitle(data as ResumeData), { shouldDirty: true });
    }, runtimeConfig.limits.autosaveDebounceMs);

    return () => window.clearTimeout(timeout);
  }, [data, form, runtimeConfig.limits.autosaveDebounceMs]);

  useEffect(() => {
    if (saveMode === "profile" || !runtimeConfig.features.guestDrafts) return;
    if (!hasMeaningfulResumeData(data as ResumeData)) return;

    const timeout = window.setTimeout(() => {
      if (!canSave) setAutosaveStatus("saving");
      const values = form.getValues();
      const serverId = serverAutosaveIdRef.current ?? localDraftServerIdRef.current;
      const saved = upsertLocalDraft(
        {
          localId: localDraftIdRef.current ?? undefined,
          title: buildResumeTitle(values.data as ResumeData),
          templateId: values.templateId,
          layout,
          data: values.data as ResumeData,
          serverId,
          lastSyncedAt: serverId ? new Date().toISOString() : null,
          syncStatus: serverId ? "synced" : "local"
        },
        runtimeConfig.limits.guestDrafts
      );

      if (saved) {
        localDraftIdRef.current = saved.localId;
        if (!canSave) setAutosaveStatus("saved");
      } else if (!canSave) {
        setAutosaveStatus("error");
      }
    }, runtimeConfig.limits.autosaveDebounceMs);

    return () => window.clearTimeout(timeout);
  }, [canSave, data, form, layout, runtimeConfig.features.guestDrafts, runtimeConfig.limits.autosaveDebounceMs, runtimeConfig.limits.guestDrafts, saveMode, templateId, title]);

  useEffect(() => {
    if (!canSave || saveMode !== "resume") return;
    if (!hasMeaningfulResumeData(data as ResumeData)) return;

    const timeout = window.setTimeout(async () => {
      if (serverAutosaveInFlightRef.current) return;

      const values = form.getValues();
      const autoTitle = buildResumeTitle(values.data as ResumeData);
      const payload = JSON.stringify({ ...values, title: autoTitle, layout });
      if (!resumeCreateSchema.safeParse({ ...values, title: autoTitle, layout }).success) return;
      if (payload === serverAutosaveBodyRef.current) return;

      serverAutosaveInFlightRef.current = true;
      setAutosaveStatus("saving");
      try {
        const targetId = serverAutosaveIdRef.current;
        const response = await fetch(targetId ? `/api/resumes/${targetId}` : "/api/resumes", {
          method: targetId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: payload
        });
        const body = await readJsonResponse(response);

        if (response.ok && body?.resume?.id) {
          setAutosaveStatus("saved");
          serverAutosaveIdRef.current = body.resume.id;
          localDraftServerIdRef.current = body.resume.id;
          serverAutosaveBodyRef.current = payload;
          saveCurrentLocalDraft();

          if (!resumeId && !serverAutosaveUrlSyncedRef.current) {
            serverAutosaveUrlSyncedRef.current = true;
            router.replace(`/builder/${body.resume.id}?step=${currentStep}`);
          }
        }
        if (!response.ok || !body?.resume?.id) setAutosaveStatus("error");
      } catch {
        setAutosaveStatus("error");
      } finally {
        serverAutosaveInFlightRef.current = false;
      }
    }, Math.max(runtimeConfig.limits.autosaveDebounceMs, 1200));

    return () => window.clearTimeout(timeout);
  }, [canSave, currentStep, data, form, layout, resumeId, router, runtimeConfig.limits.autosaveDebounceMs, saveCurrentLocalDraft, saveMode, templateId, title]);

  useEffect(() => {
    if (canSave || saveMode !== "resume" || currentStep !== "review" || hasShownAccountReminder) return;
    if (!hasMeaningfulResumeData(data as ResumeData)) return;

    saveCurrentLocalDraft();
    setHasShownAccountReminder(true);
    setIsAccountReminderOpen(true);
  }, [canSave, currentStep, data, hasShownAccountReminder, saveCurrentLocalDraft, saveMode]);

  function applyAiData(aiData: ResumeData) {
    const normalizedData = normalizeResumeData(aiData);
    form.setValue("data", normalizedData, { shouldValidate: true, shouldDirty: true });
    form.setValue("title", buildResumeTitle(normalizedData));
    setMessage(t("builder.msg.aiDraftGenerated"));
  }

  function applyImportedData(importedData: ResumeData, source: ImportSource, extractedCharacters?: number) {
    const normalizedData = normalizeResumeData(importedData);
    form.setValue("data", normalizedData, { shouldValidate: true, shouldDirty: true });
    form.setValue("title", buildResumeTitle(normalizedData), { shouldDirty: true });
    setPreviewData(normalizedData);
    setStartingPoint("import");
    setSelectedProfessionId("");
    setImportError("");
    const sourceLabel = source === "linkedin" ? "LinkedIn PDF" : source === "word" ? "Word CV" : "CV file";
    const detail = extractedCharacters ? ` ${extractedCharacters.toLocaleString()} characters were read.` : "";
    setMessage(`${sourceLabel} imported into editable fields.${detail} Review each section before downloading.`);
    goToStep("profile");
  }

  async function importCvFile(file: File | undefined, source: ImportSource) {
    if (!file || importSource) return;

    setImportError("");
    setImportSource(source);
    try {
      const formData = new FormData();
      formData.set("file", file);
      const response = await fetch("/api/cv-analyze", { method: "POST", body: formData });
      const body = await response.json();

      if (!response.ok) {
        throw new Error(body.error ?? t("builder.msg.unableImport"));
      }

      applyImportedData(body.data as ResumeData, source, body.extractedCharacters);
    } catch (error) {
      setImportError(error instanceof Error ? error.message : t("builder.msg.unableImport"));
    } finally {
      setImportSource(null);
    }
  }

  function uid(prefix: string) {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  }

  function mergeUniqueValues(current: string[], additions: string[]) {
    const values = [...current];
    const normalized = new Set(current.map((item) => item.toLowerCase()));

    for (const item of additions) {
      if (!normalized.has(item.toLowerCase())) {
        values.push(item);
        normalized.add(item.toLowerCase());
      }
    }

    return values;
  }

  function applyProfessionPreset(professionId: string) {
    setStartingPoint("profession");
    setSelectedProfessionId(professionId);
    const preset = professionOptions.find((item) => item.id === professionId);
    if (!preset) return;

    form.setValue("data.personalInfo.headline", preset.title, {
      shouldDirty: true,
      shouldValidate: true
    });
    form.setValue("data.summary", preset.summary, {
      shouldDirty: true,
      shouldValidate: true
    });
    form.setValue("data.skills", preset.skills, {
      shouldDirty: true,
      shouldValidate: true
    });
    form.setValue("title", buildResumeTitle({ ...(form.getValues("data") as ResumeData), personalInfo: { ...form.getValues("data").personalInfo, headline: preset.title } }));
    setMessage(`${preset.title}${t("builder.msg.professionAppliedSuffix")}`);
  }

  function splitListText(text: string) {
    return text
      .split(/[\n,]/)
      .map((item) => item.replace(/^[-•]\s*/, "").trim())
      .filter(Boolean);
  }

  function applyAiSection(section: AiRewriteSection, text: string) {
    if (section === "summary") {
      form.setValue("data.summary", text, { shouldDirty: true, shouldValidate: true });
      setMessage(t("builder.msg.summaryRewritten"));
      return;
    }

    if (section === "skills") {
      form.setValue("data.skills", splitListText(text), { shouldDirty: true, shouldValidate: true });
      setMessage(t("builder.msg.skillsRewritten"));
      return;
    }

    if (section === "experience") {
      const bullets = splitListText(text);
      if (bullets.length) applyAiBullets(bullets);
      return;
    }

    setMessage(t("builder.msg.aiRewriteReady"));
  }

  function applyAiSkills(skills: string[]) {
    form.setValue("data.skills", mergeUniqueValues(form.getValues("data.skills"), skills), {
      shouldDirty: true,
      shouldValidate: true
    });
    setMessage(t("builder.msg.atsKeywordsAdded"));
  }

  function applyAiBullets(bullets: string[]) {
    const cleanBullets = bullets.map((bullet) => bullet.trim()).filter(Boolean);
    if (!cleanBullets.length) return;

    const experience = form.getValues("data.experience");
    if (!experience.length) {
      experienceFields.append({
        id: uid("exp"),
        company: "",
        role: form.getValues("data.personalInfo.headline") || "Professional Experience",
        startDate: "",
        endDate: "",
        current: false,
        bullets: cleanBullets.slice(0, 6)
      });
    } else {
      form.setValue("data.experience.0.bullets", mergeUniqueValues(experience[0].bullets, cleanBullets).slice(0, 8), {
        shouldDirty: true,
        shouldValidate: true
      });
    }
    setMessage(t("builder.msg.aiBulletsAdded"));
  }

  function applyAiLayout(nextLayout: ResumeLayout, rationale?: string) {
    changeLayout(nextLayout);
    const template = templates.find((item) => getLayoutForTemplate(item.slug) === nextLayout);
    if (template) {
      form.setValue("templateId", template.id, { shouldDirty: true, shouldValidate: true });
    }
    setMessage(rationale ?? t("builder.msg.templateRecommendationApplied"));
  }

  const stepBarRef = useRef<HTMLDivElement>(null);
  const visibleSteps = builderSteps;

  function stepIndex(stepId = currentStep) {
    return visibleSteps.findIndex((step) => step.id === stepId);
  }

  function getFieldMessage(path: FieldPath<ResumeFormInput>) {
    const state = form.getFieldState(path, form.formState);
    const message = state.error?.message;

    return state.invalid ? (typeof message === "string" ? message : t("builder.msg.fieldRequired")) : "";
  }

  function invalidFieldClass(path: FieldPath<ResumeFormInput>) {
    return getFieldMessage(path) ? "border-destructive focus-visible:ring-destructive" : "";
  }

  function FieldError({ path }: { path: FieldPath<ResumeFormInput> }) {
    const message = getFieldMessage(path);
    if (!message) return null;

    return <p className="text-xs font-medium text-destructive">{message}</p>;
  }

  function suggestFieldValue({
    id,
    label,
    value,
    section,
    onApply
  }: {
    id: string;
    label: string;
    value?: string;
    section?: AiRewriteSection;
    onApply: (text: string) => void;
  }) {
    setAiFieldError("");
    setAiFieldPending(id);
    startTransition(async () => {
      try {
        const response = await fetch("/api/ai/suggest-field", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fieldLabel: label,
            currentValue: value ?? "",
            section,
            targetRole: form.getValues("data.personalInfo.headline"),
            resume: normalizeResumeData(form.getValues("data") as ResumeData)
          })
        });
        const body = await response.json().catch(() => null);
        if (!response.ok) {
          setAiFieldError(body?.error ?? t("builder.msg.aiUnavailable"));
          return;
        }
        if (body?.text) {
          onApply(body.text);
          setMessage(`${label}${t("builder.msg.suggestionAppliedSuffix")}`);
        } else {
          setAiFieldError(t("builder.msg.aiNoSuggestion"));
        }
      } catch {
        setAiFieldError(t("builder.msg.aiUnavailable"));
      } finally {
        setAiFieldPending("");
      }
    });
  }

  function AiSuggestButton({
    id,
    label,
    value,
    section,
    onApply
  }: {
    id: string;
    label: string;
    value?: string;
    section?: AiRewriteSection;
    onApply: (text: string) => void;
  }) {
    if (!aiEnabled) return null;
    const pending = aiFieldPending === id;

    return (
      <Button
        type="button"
        variant={hasText(value) ? "ghost" : "outline"}
        size="sm"
        className="min-h-10 shrink-0 gap-1 px-2"
        title={hasText(value) ? `Improve ${label} with AI` : `Auto-fill ${label} with AI`}
        aria-label={hasText(value) ? `Improve ${label} with AI` : `Auto-fill ${label} with AI`}
        disabled={Boolean(aiFieldPending)}
        onClick={() => suggestFieldValue({ id, label, value, section, onApply })}
      >
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
        <span className="hidden sm:inline">{hasText(value) ? t("builder.improve") : t("builder.autoFill")}</span>
      </Button>
    );
  }

  function firstInvalidStep() {
    const dynamicChecks: Array<{ step: BuilderStepId; paths: Array<FieldPath<ResumeFormInput>> }> = [
      {
        step: "experience",
        paths: experienceFields.fields.flatMap((_, index) => [
          `data.experience.${index}.role` as FieldPath<ResumeFormInput>,
          `data.experience.${index}.company` as FieldPath<ResumeFormInput>,
          `data.experience.${index}.startDate` as FieldPath<ResumeFormInput>,
          `data.experience.${index}.bullets` as FieldPath<ResumeFormInput>,
          `data.experience.${index}.bullets.0` as FieldPath<ResumeFormInput>
        ])
      },
      {
        step: "education",
        paths: [
          ...educationFields.fields.flatMap((_, index) => [
            `data.education.${index}.degree` as FieldPath<ResumeFormInput>,
            `data.education.${index}.school` as FieldPath<ResumeFormInput>
          ]),
          ...certificationFields.fields.flatMap((_, index) => [
            `data.certifications.${index}.name` as FieldPath<ResumeFormInput>,
            `data.certifications.${index}.issuer` as FieldPath<ResumeFormInput>
          ]),
          ...projectFields.fields.flatMap((_, index) => [
            `data.projects.${index}.name` as FieldPath<ResumeFormInput>,
            `data.projects.${index}.description` as FieldPath<ResumeFormInput>
          ]),
          ...languageFields.fields.flatMap((_, index) => [
            `data.languages.${index}.name` as FieldPath<ResumeFormInput>,
            `data.languages.${index}.proficiency` as FieldPath<ResumeFormInput>
          ]),
          ...referenceFields.fields.flatMap((_, index) => [
            `data.references.${index}.name` as FieldPath<ResumeFormInput>,
            `data.references.${index}.relation` as FieldPath<ResumeFormInput>,
            `data.references.${index}.contact` as FieldPath<ResumeFormInput>
          ]),
          ...customSections.flatMap((section, sectionIndex) => [
            `data.customSections.${sectionIndex}.title` as FieldPath<ResumeFormInput>,
            ...section.fields.flatMap((_, fieldIndex) => [
              `data.customSections.${sectionIndex}.fields.${fieldIndex}.label` as FieldPath<ResumeFormInput>,
              `data.customSections.${sectionIndex}.fields.${fieldIndex}.value` as FieldPath<ResumeFormInput>
            ])
          ])
        ]
      }
    ];

    for (const step of builderSteps) {
      const staticInvalid = requiredStepFields[step.id].some((path) => form.getFieldState(path, form.formState).invalid);
      const dynamicInvalid = dynamicChecks
        .filter((check) => check.step === step.id)
        .some((check) => check.paths.some((path) => form.getFieldState(path, form.formState).invalid));

      if (staticInvalid || dynamicInvalid) return step.id;
    }

    return "profile";
  }

  function goToStep(nextStep: BuilderStepId) {
    if (nextStep !== currentStep) {
      const url = new URL(window.location.href);
      url.searchParams.set("step", nextStep);
      window.history.pushState(null, "", `${url.pathname}${url.search}${url.hash}`);
    }
    setCurrentStep(nextStep);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  useEffect(() => {
    const bar = stepBarRef.current;
    const active = bar?.querySelector<HTMLElement>('[data-active-step="true"]');
    if (bar && active) {
      bar.scrollTo({ left: active.offsetLeft - bar.clientWidth / 2 + active.clientWidth / 2, behavior: "smooth" });
    }
  }, [currentStep]);

  function missingRequiredFor(stepId: BuilderStepId): string[] {
    const missing: string[] = [];
    if (stepId === "start" && !startingPoint) missing.push("Choose: import existing CV or create new");
    if (stepId === "profile") {
      if (!form.getValues("data.personalInfo.fullName")?.trim()) missing.push("Full Name");
      const email = form.getValues("data.personalInfo.email")?.trim() ?? "";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) missing.push("Valid Email");
    }
    if (stepId === "summary" && !form.getValues("data.summary")?.trim()) missing.push("Professional Summary");
    return missing;
  }

  function goNext() {
    const missing = missingRequiredFor(currentStep);
    if (missing.length) {
      setMissingFields(missing);
      return;
    }
    const next = visibleSteps[Math.min(stepIndex() + 1, visibleSteps.length - 1)];
    goToStep(next.id);
  }

  function goToStepGuarded(target: BuilderStepId) {
    const targetIndex = visibleSteps.findIndex((step) => step.id === target);
    if (targetIndex > currentStepIndex) {
      for (const step of visibleSteps.slice(0, targetIndex)) {
        const missing = missingRequiredFor(step.id);
        if (missing.length) {
          goToStep(step.id);
          setMissingFields(missing);
          return;
        }
      }
    }
    goToStep(target);
  }

  function goPrevious() {
    const previous = visibleSteps[Math.max(stepIndex() - 1, 0)];
    goToStep(previous.id);
  }

  function skipCurrentStep() {
    if (currentStep === "experience") {
      form.setValue("data.experience", [], { shouldDirty: true, shouldValidate: true });
    }
    if (currentStep === "education") {
      form.setValue("data.education", [], { shouldDirty: true, shouldValidate: true });
      form.setValue("data.certifications", [], { shouldDirty: true, shouldValidate: true });
    }
    if (currentStep === "projects") {
      form.setValue("data.projects", [], { shouldDirty: true, shouldValidate: true });
      form.setValue("data.languages", [], { shouldDirty: true, shouldValidate: true });
    }
    if (currentStep === "extras") {
      form.setValue("data.references", [], { shouldDirty: true, shouldValidate: true });
      form.setValue("data.customSections", [], { shouldDirty: true, shouldValidate: true });
    }
    if (currentStep === "customize") {
      form.setValue(
        "data.customization",
        {
          accentColor: "#0f766e",
          textColor: "#111827",
          headingColor: "#334155",
          fontFamily: "sans",
          fontWeight: "regular",
          signatureFont: "script",
          signatureSize: "small"
        },
        { shouldDirty: true }
      );
    }
    goNext();
  }

  function changeLayout(nextLayout: ResumeLayout) {
    setLayout(nextLayout);
    form.setValue("layout", nextLayout, { shouldDirty: true, shouldValidate: true });
  }

  function addCustomField(sectionIndex: number) {
    const sections = form.getValues("data.customSections") ?? [];
    const section = sections[sectionIndex];
    if (!section) return;

    form.setValue(
      "data.customSections",
      sections.map((item, index) =>
        index === sectionIndex
          ? { ...item, fields: [...item.fields, { id: uid("field"), label: "", value: "" }] }
          : item
      ),
      { shouldDirty: true, shouldValidate: true }
    );
  }

  function removeCustomField(sectionIndex: number, fieldIndex: number) {
    const sections = form.getValues("data.customSections") ?? [];
    form.setValue(
      "data.customSections",
      sections.map((item, index) =>
        index === sectionIndex
          ? { ...item, fields: item.fields.filter((_, indexToKeep) => indexToKeep !== fieldIndex) }
          : item
      ),
      { shouldDirty: true, shouldValidate: true }
    );
  }

  function uploadPhoto(file?: File) {
    if (!file) return;
    const extension = file.name.split(".").pop()?.toLowerCase();
    const allowedType = file.type === "image/jpeg" || file.type === "image/png" || file.type === "image/webp";
    const allowedExtension = extension === "jpg" || extension === "jpeg" || extension === "png" || extension === "webp";
    if (!allowedType || !allowedExtension) {
      setMessage(t("builder.msg.photoType"));
      return;
    }
    if (file.size > 8_000_000) {
      setMessage(t("builder.msg.photoSize"));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setPhotoCropSource(String(reader.result));
      setIsPhotoCropOpen(true);
      setMessage(t("builder.msg.adjustCrop"));
    };
    reader.readAsDataURL(file);
  }

  async function saveCroppedPhoto(photoDataUrl: string) {
    if (!canSave) {
      form.setValue("data.personalInfo.photo", photoDataUrl, {
        shouldDirty: true,
        shouldValidate: true
      });
      setPhotoCropSource(photoDataUrl);
      setMessage(t("builder.msg.photoAddedGuest"));
      return;
    }

    setMessage(t("builder.msg.uploadingPhoto"));
    const blob = await fetch(photoDataUrl).then((response) => response.blob());
    const formData = new FormData();
    formData.set("photo", blob, "profile-photo.jpg");
    const response = await fetch("/api/account/photo", {
      method: "PUT",
      body: formData
    });
    const body = await response.json().catch(() => null);
    if (!response.ok || !body?.photo) {
      setMessage(body?.error ?? t("builder.msg.photoUploadFailed"));
      return;
    }

    form.setValue("data.personalInfo.photo", body.photo, {
      shouldDirty: true,
      shouldValidate: true
    });
    setPhotoCropSource(body.photo);
    setMessage(t("builder.msg.photoAdded"));
  }

  async function removePhoto() {
    if (saveMode === "profile" && photo) {
      const response = await fetch("/api/account/photo", { method: "DELETE" });
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        setMessage(body?.error ?? t("builder.msg.photoRemoveFailed"));
        return;
      }
    }

    form.setValue("data.personalInfo.photo", "", { shouldDirty: true });
    setPhotoCropSource("");
    setMessage(t("builder.msg.photoRemoved"));
  }

  function uploadSignature(file?: File) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setMessage(t("builder.msg.signatureImageOnly"));
      return;
    }
    if (file.size > 800_000) {
      setMessage(t("builder.msg.signatureSizeLimit"));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      form.setValue("data.customization.signatureImage", String(reader.result), {
        shouldDirty: true,
        shouldValidate: true
      });
      setMessage(t("builder.msg.signatureAdded"));
    };
    reader.readAsDataURL(file);
  }

  function save(values: ResumeFormInput) {
    setMessage("");
    const compactData = compactOptionalResumeData(values.data as ResumeData);
    form.setValue("data", compactData, { shouldDirty: true, shouldValidate: true });
    startTransition(async () => {
      if (saveMode === "profile") {
        const response = await fetch("/api/profile", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(compactData)
        });
        const body = await readJsonResponse(response);
        if (!response.ok) {
          setMessage(body?.error ?? t("builder.msg.profileSaveFailed"));
          return;
        }

        setMessage(t("builder.msg.profileSaved"));
        router.refresh();
        return;
      }

      const autoTitle = buildResumeTitle(compactData);
      const targetId = resumeId ?? serverAutosaveIdRef.current;
      const response = await fetch(targetId ? `/api/resumes/${targetId}` : "/api/resumes", {
        method: targetId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, data: compactData, title: autoTitle, layout })
      });
      const body = await readJsonResponse(response);
      if (!response.ok) {
        setMessage(body?.error ?? t("builder.msg.resumeSaveFailed"));
        return;
      }

      if (body?.resume?.id) {
        serverAutosaveIdRef.current = body.resume.id;
        localDraftServerIdRef.current = body.resume.id;
        saveCurrentLocalDraft();
      }

      setMessage(targetId ? t("builder.msg.resumeUpdated") : t("builder.msg.resumeSaved"));
      if (!resumeId && body.resume?.id) {
        router.push(`/builder/${body.resume.id}?step=${currentStep}`);
      } else {
        router.refresh();
      }
    });
  }

  async function submitForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const compactData = compactOptionalResumeData(form.getValues("data") as ResumeData);
    form.setValue("data", compactData, { shouldDirty: true, shouldValidate: true });
    const valid = await form.trigger();
    if (!valid) {
      setMessage(t("builder.msg.completeFieldsSave"));
      goToStep(firstInvalidStep());
      return;
    }

    save({ ...form.getValues(), data: compactData });
  }

  async function applyProfile() {
    setMessage("");
    const response = await fetch("/api/profile");
    const body = await response.json().catch(() => null);
    if (!response.ok || !body?.profile?.data) {
      setMessage(response.status === 404 || !body?.profile ? t("builder.msg.createProfileFirst") : t("builder.msg.profileLoadFailed"));
      return;
    }

    const profileData = normalizeResumeData(body.profile.data as ResumeData);
    form.setValue("data", profileData, { shouldDirty: true, shouldValidate: true });
    setPreviewData(profileData);
    setMessage(t("builder.msg.profileApplied"));
  }

  async function updateProfileFromCurrentResume() {
    const compactData = compactOptionalResumeData(form.getValues("data") as ResumeData);
    form.setValue("data", compactData, { shouldDirty: true, shouldValidate: true });
    const valid = await form.trigger("data");
    if (!valid) {
      setMessage(t("builder.msg.completeFieldsProfile"));
      goToStep(firstInvalidStep());
      return;
    }

    setMessage("");
    const response = await fetch("/api/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(compactData)
    });
    const body = await response.json().catch(() => null);
    setMessage(response.ok ? t("builder.msg.profileUpdated") : body?.error ?? t("builder.msg.profileUpdateFailed"));
  }

  function selectTemplate(templateId: string) {
    form.setValue("templateId", templateId || null, { shouldDirty: true });
    const template = templates.find((item) => item.id === templateId);
    changeLayout(getLayoutForTemplate(template?.slug));
    const url = new URL(window.location.href);
    if (templateId) {
      url.searchParams.set("template", templateId);
    } else {
      url.searchParams.delete("template");
    }
    window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
  }

  function openAccountReminder() {
    saveCurrentLocalDraft();
    setHasShownAccountReminder(true);
    setIsAccountReminderOpen(true);
  }

  async function downloadPdf() {
    const compactData = compactOptionalResumeData(form.getValues("data") as ResumeData);
    form.setValue("data", compactData, { shouldDirty: true, shouldValidate: true });
    const valid = await form.trigger("data");
    if (!valid) {
      setMessage(t("builder.msg.completeFieldsPdf"));
      goToStep(firstInvalidStep());
      return;
    }

    setMessage("");
    try {
      const response = await fetch("/api/resumes/pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: compactData, layout })
      });
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        setMessage(typeof body?.error === "string" ? body.error : t("builder.msg.pdfFailed"));
        return;
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = buildResumePdfFilename(compactData);
      anchor.click();
      URL.revokeObjectURL(url);
      trackEvent("cv_created", resumeId);
      trackEvent("cv_downloaded", resumeId);
      if (canSave) {
        setIsPdfThankYouOpen(true);
      } else {
        openAccountReminder();
      }
    } catch {
      setMessage(t("builder.msg.pdfFailedConnection"));
    }
  }

  const currentStepIndex = stepIndex();
  const activeStep = visibleSteps[currentStepIndex] ?? visibleSteps[0];
  const nextStep = visibleSteps[currentStepIndex + 1];
  const progressPercentage = Math.round((Math.max(0, currentStepIndex) / (visibleSteps.length - 1)) * 100);
  const cvTitleCard = (
    <CvTitleCard
      title={generatedTitle}
      customTitle={data?.customTitle}
      onChange={(customTitle) => form.setValue("data.customTitle", customTitle, { shouldDirty: true, shouldValidate: true })}
    />
  );
  const showSamplePreview = !resumeId && saveMode === "resume" && !hasMeaningfulResumeData(data as ResumeData);
  const displayPreviewData = showSamplePreview ? johnDoeResumeData : previewData;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 pb-28 md:pb-20 xl:gap-8 xl:pb-0 xl:grid-cols-[minmax(480px,640px)_minmax(680px,1fr)] 2xl:grid-cols-[minmax(560px,720px)_minmax(760px,1fr)]">
      <ProfilePhotoCropDialog
        open={isPhotoCropOpen}
        source={photoCropSource}
        onOpenChange={setIsPhotoCropOpen}
        onCrop={saveCroppedPhoto}
      />
      <PdfThankYouDialog open={isPdfThankYouOpen} onOpenChange={setIsPdfThankYouOpen} />
      <Dialog open={missingFields.length > 0} onOpenChange={(open) => { if (!open) setMissingFields([]); }}>
        <DialogContent className="w-[min(92vw,420px)]">
          <DialogTitle className="text-center text-xl">Please fill required fields</DialogTitle>
          <DialogDescription className="text-center">
            These fields must be filled to go to the next step:
          </DialogDescription>
          <ul className="space-y-2">
            {missingFields.map((field) => (
              <li key={field} className="flex items-center gap-2 rounded-md bg-secondary px-3 py-2 text-sm font-medium">
                <span className="font-bold text-red-600">*</span> {field}
              </li>
            ))}
          </ul>
          <Button type="button" size="lg" className="h-12 w-full rounded-full" onClick={() => setMissingFields([])}>
            OK, I will fill them
          </Button>
        </DialogContent>
      </Dialog>
      <Dialog open={isLinkedinHelpOpen} onOpenChange={setIsLinkedinHelpOpen}>
        <DialogContent>
          <DialogTitle>Export Your LinkedIn CV</DialogTitle>
          <DialogDescription>
            LinkedIn does not provide a reliable direct profile import, so upload the PDF generated from your account.
          </DialogDescription>
          <div className="grid gap-3 text-sm leading-6">
            <div className="rounded-md border bg-secondary/40 p-3">
              <p className="font-semibold">{t("builder.linkedinStepsTitle")}</p>
              <ol className="mt-2 list-decimal space-y-1 pl-5 text-muted-foreground">
                <li>{t("builder.linkedinStep1")}</li>
                <li>{t("builder.linkedinStep2")}</li>
                <li>{t("builder.linkedinStep3")}</li>
                <li>{t("builder.linkedinStep4")}</li>
              </ol>
            </div>
            <p className="text-muted-foreground">
              After import, review names, dates, bullets, skills, and contact details because LinkedIn PDFs can vary by language and profile layout.
            </p>
          </div>
        </DialogContent>
      </Dialog>
      <Dialog open={isAccountReminderOpen} onOpenChange={setIsAccountReminderOpen}>
        <DialogContent className="w-[min(92vw,560px)]">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Save className="h-6 w-6" />
          </div>
          <DialogTitle className="text-center text-2xl">Keep this CV safe?</DialogTitle>
          <DialogDescription className="text-center text-base leading-7">
            Your CV is saved in this browser for now. Creating an account lets you edit it later, duplicate it, save cover letters,
            and share your CV with anyone.
          </DialogDescription>
          <div className="rounded-md bg-secondary/50 p-3 text-sm text-muted-foreground">
            You can skip this reminder and continue without an account. If you login or create an account, we will import this draft into your dashboard automatically.
          </div>
          <div className="grid gap-2 sm:grid-cols-3">
            <Button asChild onClick={() => saveCurrentLocalDraft()}>
              <Link href="/register">
                <UserPlus className="h-4 w-4" />
                {t("builder.createAccount")}
              </Link>
            </Button>
            <Button asChild variant="outline" onClick={() => saveCurrentLocalDraft()}>
              <Link href="/login?callbackUrl=/dashboard">
                <LogIn className="h-4 w-4" />
                {t("nav.login")}
              </Link>
            </Button>
            <Button type="button" variant="ghost" onClick={() => setIsAccountReminderOpen(false)}>
              {t("builder.skipForNow")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
        <BuilderMobileProgress
          stepNumber={Math.max(1, currentStepIndex + 1)}
          stepCount={visibleSteps.length}
          stepTitle={t(`step.${activeStep.id}` as TranslationKey)}
          progressPercentage={progressPercentage}
          onOpenPreview={() => setIsPreviewOpen(true)}
          sticky={saveMode !== "profile"}
        />
        <div
          className={cn(
            "z-30 hidden rounded-xl border bg-card/95 p-3 shadow-sm backdrop-blur sm:p-4 md:block xl:col-span-2",
            saveMode === "profile" ? "lg:sticky lg:top-4" : "sticky top-16 xl:top-[72px]"
          )}
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-sm font-semibold">
                {t("builder.step")} {Math.max(1, currentStepIndex + 1)} {t("builder.of")} {visibleSteps.length}: {t(`step.${activeStep.id}` as TranslationKey)}
              </p>
              <p className="hidden text-xs text-muted-foreground sm:block">{t("builder.stepHint")}</p>
            </div>
            <span className="rounded-full bg-primary/10 px-3 py-1 text-sm font-semibold text-primary">
              {progressPercentage}%
            </span>
          </div>
          <div
            className="h-1.5 overflow-hidden rounded-full bg-secondary sm:mb-3 sm:h-2"
            role="progressbar"
            aria-label={t("builder.progressAria")}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progressPercentage}
          >
            <div
              className="h-full rounded-full bg-primary transition-[width] duration-500 ease-out"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
          <div className="hidden items-center gap-2 sm:flex">
            <button
              type="button"
              onClick={goPrevious}
              disabled={currentStepIndex <= 0}
              aria-label="Previous step"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border bg-background shadow-sm transition hover:border-primary disabled:opacity-30"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <div
              ref={stepBarRef}
              className="relative flex flex-1 snap-x items-center gap-2 overflow-x-auto scroll-smooth px-[38%] py-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {visibleSteps.map((step, index) => {
                const Icon = step.icon;
                const active = step.id === currentStep;
                const complete = index < currentStepIndex;
                const distance = Math.abs(index - currentStepIndex);
                return (
                  <button
                    key={step.id}
                    type="button"
                    data-active-step={active ? "true" : undefined}
                    onClick={() => goToStepGuarded(step.id)}
                    aria-current={active ? "step" : undefined}
                    style={{ opacity: active ? 1 : Math.max(0.28, 0.75 - distance * 0.16) }}
                    className={cn(
                      "flex shrink-0 snap-center items-center gap-2 whitespace-nowrap rounded-full border font-semibold transition-all duration-500",
                      active
                        ? "min-h-12 scale-105 border-primary bg-primary px-5 text-sm text-primary-foreground shadow-md"
                        : "min-h-10 bg-background px-3.5 text-xs text-muted-foreground hover:border-primary/50",
                      complete && !active && "border-primary/40 text-primary"
                    )}
                  >
                    <span
                      className={cn(
                        "flex shrink-0 items-center justify-center rounded-full",
                        active ? "h-7 w-7 bg-primary-foreground/20" : "h-6 w-6 bg-secondary"
                      )}
                    >
                      {complete ? <Check className="h-3.5 w-3.5" /> : <Icon className="h-3.5 w-3.5" />}
                    </span>
                    {t(`step.${step.id}` as TranslationKey)}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={goNext}
              disabled={currentStepIndex >= visibleSteps.length - 1}
              aria-label="Next step"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border bg-background shadow-sm transition hover:border-primary disabled:opacity-30"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
          <div className="mt-2 hidden items-center justify-center gap-1.5 sm:flex" aria-hidden="true">
            {visibleSteps.map((step, index) => (
              <span
                key={step.id}
                className={cn(
                  "h-1.5 rounded-full transition-all duration-300",
                  index === currentStepIndex ? "w-6 bg-primary" : index < currentStepIndex ? "w-1.5 bg-primary/60" : "w-1.5 bg-secondary"
                )}
              />
            ))}
          </div>
        </div>

      <form
        onSubmit={submitForm}
        className="space-y-4"
      >
        <div key={currentStep} className="space-y-4 animate-in fade-in slide-in-from-right-2 duration-300">
        {currentStep === "start" ? (
          <>
        <StartStepMobile
          startingPoint={startingPoint}
          onSelectStartingPoint={(value) => {
            setStartingPoint(value);
            setMessage("");
          }}
          importing={Boolean(importSource)}
          importError={importError}
          onImportFile={(file) => importCvFile(file, file?.name.toLowerCase().endsWith(".docx") ? "word" : "file")}
          onOpenLinkedinHelp={() => setIsLinkedinHelpOpen(true)}
          professions={professionOptions}
          selectedProfessionId={selectedProfessionId}
          onSelectProfession={applyProfessionPreset}
          titleCard={cvTitleCard}
        />
        <div className="hidden space-y-4 md:block">
        <Card>
          <CardHeader>
            <CardTitle>{t("builder.haveExistingCv")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-md border bg-secondary/50 p-3">
              <p className="text-xs font-medium uppercase tracking-normal text-muted-foreground">{t("builder.selectedTemplate")}</p>
              <p className="mt-1 text-sm font-semibold">{selectedTemplate?.name ?? t("builder.resumeTemplateFallback")}</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => {
                  setStartingPoint("import");
                  setMessage("");
                }}
                className={cn(
                  "relative flex flex-col items-start gap-3 rounded-2xl border bg-background p-4 text-left transition-colors hover:border-primary sm:min-h-[150px] sm:justify-between",
                  startingPoint === "import" && "border-primary bg-primary/5"
                )}
                aria-pressed={startingPoint === "import"}
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-md border bg-secondary text-primary">
                  <FileUp className="h-5 w-5" />
                </span>
                <span>
                  <span className="block text-base font-semibold">{t("builder.yesImport")}</span>
                  <span className="mt-1 block text-sm leading-5 text-muted-foreground">
                    {t("builder.yesImportDesc")}
                  </span>
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setStartingPoint("profession");
                  setMessage("");
                }}
                className={cn(
                  "relative flex flex-col items-start gap-3 rounded-2xl border bg-background p-4 text-left transition-colors hover:border-primary sm:min-h-[150px] sm:justify-between",
                  startingPoint === "profession" && "border-primary bg-primary/5"
                )}
                aria-pressed={startingPoint === "profession"}
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-md border bg-secondary text-primary">
                  <Briefcase className="h-5 w-5" />
                </span>
                <span>
                  <span className="block text-base font-semibold">{t("builder.noCreateNew")}</span>
                  <span className="mt-1 block text-sm leading-5 text-muted-foreground">
                    {t("builder.noCreateNewDesc")}
                  </span>
                </span>
              </button>
            </div>
            {cvTitleCard}
          </CardContent>
        </Card>

        {startingPoint === "import" ? (
          <Card className="overflow-hidden border-primary/20">
            <CardHeader>
              <CardTitle className="flex flex-wrap items-center justify-between gap-3">
                <span className="flex items-center gap-2">
                  <FileUp className="h-5 w-5" />
                  {t("builder.importExistingTitle")}
                </span>
                <span className="rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                  {t("builder.quickStart")}
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm leading-6 text-muted-foreground">
                Bring in an existing CV and convert it into editable builder fields. You will review each section before downloading.
              </p>
              <div className="grid gap-3 lg:grid-cols-3">
                {importOptions.map((option) => {
                  const Icon = option.icon;
                  const loading = importSource === option.id;

                  return (
                    <div key={option.id} className="flex min-h-[190px] flex-col justify-between rounded-lg border bg-background p-4 shadow-sm">
                      <div className="space-y-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-md border bg-secondary">
                          <Icon className="h-5 w-5 text-primary" />
                        </span>
                        <div>
                          <p className="font-semibold">{t(`builder.import.${option.id}.title` as TranslationKey)}</p>
                          <p className="mt-1 text-sm leading-5 text-muted-foreground">{t(`builder.import.${option.id}.desc` as TranslationKey)}</p>
                        </div>
                      </div>
                      <div className="mt-4 flex flex-wrap gap-2">
                        <Button asChild type="button" variant={option.id === "linkedin" ? "default" : "outline"} size="sm" disabled={Boolean(importSource)}>
                          <label>
                            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileUp className="h-4 w-4" />}
                            {loading ? t("builder.importing") : t("builder.chooseFile")}
                            <input
                              type="file"
                              accept={option.accept}
                              className="sr-only"
                              disabled={Boolean(importSource)}
                              onChange={(event) => {
                                importCvFile(event.target.files?.[0], option.id);
                                event.target.value = "";
                              }}
                            />
                          </label>
                        </Button>
                        {option.id === "linkedin" ? (
                          <Button type="button" variant="ghost" size="sm" onClick={() => setIsLinkedinHelpOpen(true)}>
                            <HelpCircle className="h-4 w-4" />
                            {t("builder.howToExport")}
                          </Button>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>
              {importError ? <p className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">{importError}</p> : null}
            </CardContent>
          </Card>
        ) : null}

        {startingPoint === "profession" ? (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="h-5 w-5" />
                {t("builder.selectProfessionCustom")}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-2">
                <div className="flex items-center gap-2">
                  <Label htmlFor="profession">{t("builder.profession")}</Label>
                  <FieldHelp text={t("builder.professionHelp")} />
                </div>
                <div className="relative">
                  <Briefcase className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <select
                    id="profession"
                    className="h-10 w-full rounded-md border bg-background pl-9 pr-3 text-sm"
                    value={selectedProfessionId}
                    onChange={(event) => applyProfessionPreset(event.target.value)}
                  >
                    <option value="">{t("builder.customProfile")}</option>
                    {professionOptions.map((profession) => (
                      <option key={profession.id} value={profession.id}>
                        {profession.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <p className="text-sm text-muted-foreground">
                After choosing a profession, continue to details to edit the summary, skills, and contact information.
              </p>
            </CardContent>
          </Card>
        ) : null}
        </div>
          </>
        ) : null}

        {(currentStep === "profile" || currentStep === "political" || currentStep === "details" || currentStep === "summary") ? (
          <>
        {currentStep === "profile" ? (
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <UserRound className="h-5 w-5" />
                </span>
                <div>
                  <CardTitle>{t("builder.personalInfo")}</CardTitle>
                  <p className="text-xs text-muted-foreground">{t("builder.basicEssentials")} · <span className="font-bold text-red-600">*</span> {t("builder.requiredBasic")}</p>
                </div>
              </div>
              <span className="hidden shrink-0 items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary sm:flex">
                <Check className="h-3.5 w-3.5" />
                {autosaveStatus === "saving" ? t("builder.autosave.saving") : autosaveStatus === "error" ? t("builder.autosave.error") : t("builder.autoSaved")}
              </span>
            </div>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-3 rounded-2xl bg-secondary/50 p-4 sm:flex-row sm:items-center">
              <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-md border bg-secondary">
                {photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={photo} alt={t("builder.cvProfileAlt")} className="h-full w-full object-cover object-center" />
                ) : (
                  <ImagePlus className="h-5 w-5 text-muted-foreground" />
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <Button asChild type="button" variant="outline">
                  <label>
                    <ImagePlus className="h-4 w-4" />
                    {t("builder.uploadPhoto")}
                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                      className="sr-only"
                      onChange={(event) => {
                        uploadPhoto(event.target.files?.[0]);
                        event.target.value = "";
                      }}
                    />
                  </label>
                </Button>
                {photo ? (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setPhotoCropSource(photo);
                      setIsPhotoCropOpen(true);
                    }}
                  >
                    {t("builder.cropPhoto")}
                  </Button>
                ) : null}
                {photo ? (
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={removePhoto}
                  >
                    <X className="h-4 w-4" />
                    {t("builder.remove")}
                  </Button>
                ) : null}
              </div>
            </div>
            <div className="flex gap-3 rounded-2xl bg-primary/5 p-4">
              <Lightbulb className="h-5 w-5 shrink-0 text-primary" />
              <div>
                <p className="text-sm font-semibold">{t("builder.proTip")}</p>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">{t("builder.proTipPhoto")}</p>
              </div>
            </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label>{t("builder.fullName").replace(" *", "")}<RequiredStar /></Label>
                <Input
                  placeholder="Your full name"
                  aria-invalid={Boolean(getFieldMessage("data.personalInfo.fullName"))}
                  className={invalidFieldClass("data.personalInfo.fullName")}
                  {...form.register("data.personalInfo.fullName")}
                />
                <FieldError path="data.personalInfo.fullName" />
              </div>
              <div className="grid gap-2">
                <Label>{t("builder.jobTitle")}</Label>
                <div className="flex gap-2">
                <Input placeholder="e.g. Sales Executive" {...form.register("data.personalInfo.headline")} />
                <AiSuggestButton
                  id="personal-headline"
                  label="Headline"
                  value={form.watch("data.personalInfo.headline")}
                  section="summary"
                  onApply={(text) => form.setValue("data.personalInfo.headline", text, { shouldDirty: true, shouldValidate: true })}
                />
                </div>
              </div>
              <div className="grid gap-2">
                <Label>{t("builder.email").replace(" *", "")}<RequiredStar /></Label>
                <Input
                  type="email"
                  placeholder="you@example.com"
                  aria-invalid={Boolean(getFieldMessage("data.personalInfo.email"))}
                  className={invalidFieldClass("data.personalInfo.email")}
                  {...form.register("data.personalInfo.email")}
                />
                <FieldError path="data.personalInfo.email" />
              </div>
              <div className="grid gap-2">
                <Label>{t("builder.mobileWhatsapp")}</Label>
                <Input type="tel" placeholder="+971 5X XXX XXXX" {...form.register("data.personalInfo.phone")} />
              </div>
              <div className="grid gap-2">
                <Label>{t("builder.currentCity")}</Label>
                <Input placeholder="e.g. Dubai" {...form.register("data.personalInfo.location")} />
              </div>
              <div className="grid gap-2">
                <Label>{t("builder.country")}</Label>
                <select className="h-11 w-full rounded-md border bg-background px-3 text-sm" {...form.register("data.personalInfo.country")}>
                  <option value="">{t("builder.selectCountry")}</option>
                  {countryOptions.map((country) => (
                    <option key={country} value={country}>{country}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="space-y-3 rounded-lg border bg-secondary/30 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold">{t("builder.socialLinks")}</p>
                  <p className="text-xs text-muted-foreground">{t("builder.socialLinksDesc")}</p>
                </div>
                <Button type="button" variant="outline" size="sm" onClick={() => socialLinkFields.append({ id: uid("social"), type: "LinkedIn", url: "" })}>
                  <ListPlus className="h-4 w-4" /> {t("builder.addLink")}
                </Button>
              </div>
              {socialLinkFields.fields.map((field, index) => (
                <div key={field.id} className="grid gap-2 sm:grid-cols-[160px_1fr_auto]">
                  <select className="h-11 rounded-md border bg-background px-3 text-sm" {...form.register(`data.personalInfo.socialLinks.${index}.type`)}>
                    {socialLinkTypes.map((type) => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                  <Input placeholder="Paste your link" {...form.register(`data.personalInfo.socialLinks.${index}.url`)} />
                  <Button type="button" variant="ghost" size="sm" onClick={() => socialLinkFields.remove(index)}>
                    <X className="h-4 w-4" /> Remove
                  </Button>
                </div>
              ))}
              {!socialLinkFields.fields.length ? <p className="text-sm text-muted-foreground">{t("builder.noLinks")}</p> : null}
            </div>
          </CardContent>
        </Card>
        ) : null}

        {currentStep === "details" ? (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">{t("builder.moreDetails")} <OptionalBadge /></CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label>{t("builder.nationality")}</Label>
              <select className="h-11 w-full rounded-md border bg-background px-3 text-sm" {...form.register("data.personalDetails.nationality")}>
                <option value="">{t("builder.selectNationality")}</option>
                {nationalityOptions.map((nationality) => (
                  <option key={nationality} value={nationality}>{nationality}</option>
                ))}
              </select>
            </div>
            <div className="grid gap-2">
              <Label>{t("builder.dateOfBirth")}</Label>
              <Input
                type="date"
                value={dobToInputValue(form.watch("data.personalDetails.dateOfBirth"))}
                onChange={(event) => form.setValue("data.personalDetails.dateOfBirth", dobFromInputValue(event.target.value), { shouldDirty: true })}
              />
            </div>
            <div className="grid gap-2">
              <Label>{t("builder.visaStatus")} <OptionalBadge /></Label>
              <select className="h-11 w-full rounded-md border bg-background px-3 text-sm" {...form.register("data.personalDetails.visaStatus")}>
                <option value="">{t("builder.selectVisaOptional")}</option>
                {["Employment Visa", "Residence Visa", "Visit Visa", "Tourist Visa", "Golden Visa", "Freelance Visa", "Student Visa", "Family Visa", "Own Visa", "No Visa"].map((option) => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
              <OptionalNote />
            </div>
            <div className="grid gap-2">
              <Label>{t("builder.drivingLicense")} <OptionalBadge /></Label>
              <select className="h-11 w-full rounded-md border bg-background px-3 text-sm" {...form.register("data.personalDetails.drivingLicense")}>
                <option value="">Don&apos;t show (optional)</option>
                {["UAE Driving License", "GCC Driving License", "Bangladesh Driving License", "International Driving License", "Valid Driving License"].map((option) => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
              <OptionalNote />
            </div>
            <div className="grid gap-2">
              <Label>{t("builder.passportNumber")} <OptionalBadge /></Label>
              <select
                className="h-11 w-full rounded-md border bg-background px-3 text-sm"
                value={showPassport ? "yes" : "no"}
                onChange={(event) => {
                  const show = event.target.value === "yes";
                  setShowPassport(show);
                  if (!show) form.setValue("data.personalDetails.passportNo", "", { shouldDirty: true });
                }}
              >
                <option value="no">{t("builder.dontShowOptional")}</option>
                <option value="yes">{t("builder.addPassport")}</option>
              </select>
              {showPassport ? <Input placeholder={t("builder.passportNumberPh")} {...form.register("data.personalDetails.passportNo")} /> : null}
              <OptionalNote />
            </div>
            <div className="grid gap-2">
              <Label>{t("builder.emiratesId")} <OptionalBadge /></Label>
              <select
                className="h-11 w-full rounded-md border bg-background px-3 text-sm"
                value={showEmiratesId ? "yes" : "no"}
                onChange={(event) => {
                  const show = event.target.value === "yes";
                  setShowEmiratesId(show);
                  if (!show) form.setValue("data.personalDetails.emiratesId", "", { shouldDirty: true });
                }}
              >
                <option value="no">{t("builder.dontShowOptional")}</option>
                <option value="yes">{t("builder.addEmiratesId")}</option>
              </select>
              {showEmiratesId ? <Input placeholder="784-XXXX-XXXXXXX-X" {...form.register("data.personalDetails.emiratesId")} /> : null}
              <OptionalNote />
            </div>
          </CardContent>
        </Card>
        ) : null}

        {currentStep === "political" ? (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2">
                  {t("builder.political")} <OptionalBadge />
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    politicalActivityFields.append({
                      id: uid("political-activity"),
                      title: "",
                      organisation: "",
                      period: "",
                      description: ""
                    })
                  }
                >
                  {t("builder.addActivity")}
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <p className="text-sm text-muted-foreground">{t("builder.politicalDesc")}</p>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label>{t("builder.fathersName")}</Label>
                  <Input placeholder={t("builder.fathersNamePh")} {...form.register("data.politicalProfile.fathersName")} />
                </div>
                <div className="grid gap-2">
                  <Label>{t("builder.mothersName")}</Label>
                  <Input placeholder={t("builder.mothersNamePh")} {...form.register("data.politicalProfile.mothersName")} />
                </div>
                <div className="grid gap-2">
                  <Label>{t("builder.district")}</Label>
                  <Input placeholder={t("builder.district")} {...form.register("data.politicalProfile.district")} />
                </div>
                <div className="grid gap-2">
                  <Label>{t("builder.upazila")}</Label>
                  <Input placeholder={t("builder.upazila")} {...form.register("data.politicalProfile.upazila")} />
                </div>
                <div className="grid gap-2">
                  <Label>{t("builder.union")}</Label>
                  <Input placeholder={t("builder.union")} {...form.register("data.politicalProfile.union")} />
                </div>
                <div className="grid gap-2">
                  <Label>{t("builder.postOffice")}</Label>
                  <Input placeholder={t("builder.postOfficePh")} {...form.register("data.politicalProfile.postOffice")} />
                </div>
                <div className="grid gap-2">
                  <Label>{t("builder.village")}</Label>
                  <Input placeholder={t("builder.village")} {...form.register("data.politicalProfile.village")} />
                </div>
                <div className="grid gap-2">
                  <Label>{t("builder.presentAddress")}</Label>
                  <Input placeholder={t("builder.presentAddressPh")} {...form.register("data.politicalProfile.presentAddress")} />
                </div>
                <div className="grid gap-2 sm:col-span-2">
                  <Label>Apply for Position (আবেদনকৃত পদ) <OptionalBadge /></Label>
                  <select
                    className="h-11 w-full rounded-md border bg-background px-3 text-sm"
                    value={politicalPositions.some((position) => position.en === translatePoliticalPosition(form.watch("data.politicalProfile.applyingPosition"))) ? translatePoliticalPosition(form.watch("data.politicalProfile.applyingPosition")) : ""}
                    onChange={(event) => form.setValue("data.politicalProfile.applyingPosition", event.target.value, { shouldDirty: true })}
                  >
                    <option value="">Select position (optional)</option>
                    {politicalPositions.map((position, index) => (
                      <option key={position.en} value={position.en}>{index + 1}. {position.en} ({position.bn})</option>
                    ))}
                  </select>
                  {translatePoliticalPosition(form.watch("data.politicalProfile.applyingPosition")) === "Member & Other" ? (
                    <Input
                      placeholder={t("builder.customPositionPh")}
                      {...form.register("data.politicalProfile.applyingPositionCustom")}
                    />
                  ) : null}
                  <OptionalNote />
                </div>
                <div className="grid gap-2">
                  <Label>{t("builder.partyOrganisation")}</Label>
                  <Input placeholder={t("builder.partyOrganisationPh")} {...form.register("data.politicalProfile.partyOrOrganisation")} />
                </div>
                <div className="grid gap-2">
                  <Label>{t("builder.constituency")}</Label>
                  <Input placeholder={t("builder.constituencyPh")} {...form.register("data.politicalProfile.constituency")} />
                </div>
                <div className="grid gap-2 sm:col-span-2">
                  <Label>{t("builder.currentPosition")}</Label>
                  <Input placeholder="e.g. Founding Member, Media & IT Lead, Community Leader" {...form.register("data.politicalProfile.currentPosition")} />
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <h3 className="text-sm font-semibold">Political &amp; Social Activities</h3>
                  <p className="text-sm text-muted-foreground">
                    Add party roles, movement support, expatriate welfare, social work, scouting, or community leadership.
                  </p>
                </div>
                {politicalActivityFields.fields.map((field, index) => (
                  <div key={field.id} className="space-y-3 rounded-md border p-3">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Input
                        placeholder={t("builder.activityTitlePh")}
                        aria-invalid={Boolean(getFieldMessage(`data.politicalProfile.activities.${index}.title` as FieldPath<ResumeFormInput>))}
                        className={invalidFieldClass(`data.politicalProfile.activities.${index}.title` as FieldPath<ResumeFormInput>)}
                        {...form.register(`data.politicalProfile.activities.${index}.title`)}
                      />
                      <Input placeholder={t("builder.organisationPh")} {...form.register(`data.politicalProfile.activities.${index}.organisation`)} />
                      <Input placeholder={t("builder.periodPh")} {...form.register(`data.politicalProfile.activities.${index}.period`)} />
                      <Button type="button" variant="ghost" size="sm" className="justify-self-start" onClick={() => politicalActivityFields.remove(index)}>
                        <X className="h-4 w-4" />
                        {t("builder.removeActivity")}
                      </Button>
                    </div>
                    <FieldError path={`data.politicalProfile.activities.${index}.title` as FieldPath<ResumeFormInput>} />
                    <Textarea
                      placeholder={t("builder.activityDescPh")}
                      {...form.register(`data.politicalProfile.activities.${index}.description`)}
                    />
                  </div>
                ))}
                {!politicalActivityFields.fields.length ? (
                  <p className="text-sm text-muted-foreground">{t("builder.noActivities")}</p>
                ) : null}
              </div>

              <div className="grid gap-2">
                <Label>{t("builder.personalStatement")}</Label>
                <Textarea
                  placeholder="As a socially conscious expatriate and political activist, I have devoted my career to advocating for justice, expatriate welfare, and democratic reform..."
                  {...form.register("data.politicalProfile.personalStatement")}
                />
              </div>
            </CardContent>
          </Card>
        ) : null}

        {currentStep === "summary" ? (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {t("builder.summary")}<RequiredStar />
              <span className="text-xs font-normal text-primary">{t("builder.basicEssential")}</span>
              <FieldHelp text={t("builder.summaryHelp")} />
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3 rounded-lg border bg-secondary/30 p-3">
              <div className="grid gap-2">
                <Label htmlFor="summary-profession">Your profession</Label>
                <select
                  id="summary-profession"
                  className="h-11 w-full rounded-md border bg-background px-3 text-sm"
                  value={selectedProfessionId}
                  onChange={(event) => applyProfessionPreset(event.target.value)}
                >
                  <option value="">Custom profile (write myself)</option>
                  {professionOptions.map((profession) => (
                    <option key={profession.id} value={profession.id}>{profession.title}</option>
                  ))}
                </select>
                <p className="text-xs text-muted-foreground">Choosing a profession fills your summary and skills. You can edit both below.</p>
              </div>
              {selectedProfessionId ? (
                <div className="flex flex-wrap gap-1.5">
                  {(professionOptions.find((item) => item.id === selectedProfessionId)?.skills ?? []).map((skill) => {
                    const active = form.watch("data.skills").includes(skill);
                    return (
                      <button
                        key={skill}
                        type="button"
                        aria-pressed={active}
                        onClick={() =>
                          form.setValue(
                            "data.skills",
                            active ? form.getValues("data.skills").filter((item) => item !== skill) : [...form.getValues("data.skills"), skill],
                            { shouldDirty: true, shouldValidate: true }
                          )
                        }
                        className={active ? "min-h-9 rounded-full bg-primary px-3 text-xs font-semibold text-primary-foreground" : "min-h-9 rounded-full border bg-background px-3 text-xs font-medium text-muted-foreground"}
                      >
                        {skill}
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </div>
            <div className="grid gap-2">
              <div className="flex gap-2">
                <Textarea
                  placeholder="Product operations manager with 7 years of experience improving customer journeys, coordinating cross-functional launches, and building efficient processes."
                  aria-invalid={Boolean(getFieldMessage("data.summary"))}
                  className={invalidFieldClass("data.summary")}
                  {...form.register("data.summary")}
                />
                <AiSuggestButton
                  id="summary"
                  label="Professional summary"
                  value={form.watch("data.summary")}
                  section="summary"
                  onApply={(text) => form.setValue("data.summary", text, { shouldDirty: true, shouldValidate: true })}
                />
              </div>
              <FieldError path="data.summary" />
            </div>
            <div className="grid gap-2">
              <div className="flex items-center gap-2">
                <Label htmlFor="skill-preset">{t("builder.quickAddSkills")}</Label>
                <FieldHelp text={t("builder.skillsHelp")} />
              </div>
              <select
                id="skill-preset"
                className={quickSelectClass}
                defaultValue=""
                onChange={(event) => {
                  const preset = skillPresetGroups.find((item) => item.id === event.target.value);
                  if (preset) {
                    form.setValue("data.skills", mergeUniqueValues(form.getValues("data.skills"), preset.skills), {
                      shouldDirty: true,
                      shouldValidate: true
                    });
                  }
                  event.currentTarget.value = "";
                }}
              >
                <option value="">{t("builder.chooseSkillPreset")}</option>
                {skillPresetGroups.map((preset) => (
                  <option key={preset.id} value={preset.id}>{t(`builder.skillGroup.${preset.id}` as TranslationKey)}</option>
                ))}
              </select>
              <div className="grid gap-2">
                <Label>Soft Skills (tap to add)</Label>
                <div className="flex flex-wrap gap-1.5">
                  {softSkillOptions.map((skill) => {
                    const active = form.watch("data.skills").includes(skill);
                    return (
                      <button
                        key={skill}
                        type="button"
                        aria-pressed={active}
                        onClick={() =>
                          form.setValue(
                            "data.skills",
                            active ? form.getValues("data.skills").filter((item) => item !== skill) : [...form.getValues("data.skills"), skill],
                            { shouldDirty: true, shouldValidate: true }
                          )
                        }
                        className={active ? "min-h-9 rounded-full bg-primary px-3 text-xs font-semibold text-primary-foreground" : "min-h-9 rounded-full border bg-background px-3 text-xs font-medium text-muted-foreground"}
                      >
                        {skill}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="flex gap-2">
                <Input
                  placeholder="Product Operations, Process Improvement, Analytics"
                  value={form.watch("data.skills").join(", ")}
                  onChange={(event) => form.setValue("data.skills", event.target.value.split(",").map((skill) => skill.trim()).filter(Boolean))}
                />
                <AiSuggestButton
                  id="skills"
                  label="Skills"
                  value={form.watch("data.skills").join(", ")}
                  section="skills"
                  onApply={(text) => form.setValue("data.skills", splitListText(text), { shouldDirty: true, shouldValidate: true })}
                />
              </div>
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs text-muted-foreground">{t("builder.skillsNote")}</p>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={!form.watch("data.skills").length}
                  onClick={() => form.setValue("data.skills", [], { shouldDirty: true })}
                >
                  {t("builder.skipSkills")}
                </Button>
              </div>
            </div>
            <div className="grid gap-2">
              <div className="flex items-center gap-2">
                <Label htmlFor="hobby-preset">{t("builder.quickAddHobbies")}</Label>
                <FieldHelp text={t("builder.hobbiesHelp")} />
              </div>
              <select
                id="hobby-preset"
                className={quickSelectClass}
                defaultValue=""
                onChange={(event) => {
                  if (event.target.value) {
                    form.setValue(
                      "data.hobbies",
                      mergeUniqueValues(form.getValues("data.hobbies") ?? [], [event.target.value]),
                      { shouldDirty: true, shouldValidate: true }
                    );
                  }
                  event.currentTarget.value = "";
                }}
              >
                <option value="">{t("builder.chooseHobby")}</option>
                {hobbyOptions.map((hobby) => (
                  <option key={hobby} value={hobby}>{hobby}</option>
                ))}
              </select>
              <Input
                placeholder="Reading, Traveling, Volunteering"
                value={(form.watch("data.hobbies") ?? []).join(", ")}
                onChange={(event) => form.setValue("data.hobbies", event.target.value.split(",").map((hobby) => hobby.trim()).filter(Boolean))}
              />
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs text-muted-foreground">{t("builder.hobbiesNote")}</p>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={!(form.watch("data.hobbies") ?? []).length}
                  onClick={() => form.setValue("data.hobbies", [], { shouldDirty: true })}
                >
                  {t("builder.skipHobbies")}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
        ) : null}
          </>
        ) : null}

        {currentStep === "experience" ? (
          <>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2">
                {t("builder.experience")}
                <OptionalBadge />
                <FieldHelp text={t("builder.experienceHelp")} />
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  experienceFields.append({
                    id: uid("exp"),
                    company: "",
                    role: "",
                    startDate: "",
                    endDate: "",
                    current: false,
                    bullets: [""]
                  })
                }
              >
                {t("builder.add")}
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {experienceFields.fields.map((field, index) => (
              <div key={field.id} className="space-y-3 rounded-md border p-3">
                <div className="flex justify-end">
                  <Button type="button" variant="ghost" size="sm" onClick={() => experienceFields.remove(index)}>
                    {t("builder.remove")}
                  </Button>
                </div>
                <div className="grid gap-2">
                  <Input
                    placeholder="Senior Product Operations Manager"
                    aria-invalid={Boolean(getFieldMessage(`data.experience.${index}.role` as FieldPath<ResumeFormInput>))}
                    className={invalidFieldClass(`data.experience.${index}.role` as FieldPath<ResumeFormInput>)}
                    {...form.register(`data.experience.${index}.role`)}
                  />
                  <FieldError path={`data.experience.${index}.role` as FieldPath<ResumeFormInput>} />
                </div>
                <div className="grid gap-2">
                  <Input
                    placeholder="Northstar Labs"
                    aria-invalid={Boolean(getFieldMessage(`data.experience.${index}.company` as FieldPath<ResumeFormInput>))}
                    className={invalidFieldClass(`data.experience.${index}.company` as FieldPath<ResumeFormInput>)}
                    {...form.register(`data.experience.${index}.company`)}
                  />
                  <FieldError path={`data.experience.${index}.company` as FieldPath<ResumeFormInput>} />
                </div>
                <Input placeholder="Austin, TX" {...form.register(`data.experience.${index}.location`)} />
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="grid gap-2">
                    <Input
                      placeholder="Mar 2022"
                      aria-invalid={Boolean(getFieldMessage(`data.experience.${index}.startDate` as FieldPath<ResumeFormInput>))}
                      className={invalidFieldClass(`data.experience.${index}.startDate` as FieldPath<ResumeFormInput>)}
                      {...form.register(`data.experience.${index}.startDate`)}
                    />
                    <FieldError path={`data.experience.${index}.startDate` as FieldPath<ResumeFormInput>} />
                  </div>
                  <Input placeholder="Present" {...form.register(`data.experience.${index}.endDate`)} />
                </div>
                <div className="grid gap-2">
                  <div className="flex gap-2">
                    <Textarea
                      placeholder={"Led launch operations for three product lines.\nReduced support response time by 35%."}
                      aria-invalid={Boolean(
                        getFieldMessage(`data.experience.${index}.bullets` as FieldPath<ResumeFormInput>) ||
                          getFieldMessage(`data.experience.${index}.bullets.0` as FieldPath<ResumeFormInput>)
                      )}
                      className={cn(
                        invalidFieldClass(`data.experience.${index}.bullets` as FieldPath<ResumeFormInput>),
                        invalidFieldClass(`data.experience.${index}.bullets.0` as FieldPath<ResumeFormInput>)
                      )}
                      value={form.watch(`data.experience.${index}.bullets`).join("\n")}
                      onChange={(event) =>
                        form.setValue(
                          `data.experience.${index}.bullets`,
                          event.target.value.split("\n").map((bullet) => bullet.trim()).filter(Boolean),
                          { shouldDirty: true, shouldValidate: true }
                        )
                      }
                    />
                    <AiSuggestButton id={`experience-${index}-bullets`} label="Experience bullets" value={form.watch(`data.experience.${index}.bullets`).join("\n")} section="experience" onApply={(text) => form.setValue(`data.experience.${index}.bullets`, splitListText(text), { shouldDirty: true, shouldValidate: true })} />
                  </div>
                  <FieldError path={`data.experience.${index}.bullets` as FieldPath<ResumeFormInput>} />
                  <FieldError path={`data.experience.${index}.bullets.0` as FieldPath<ResumeFormInput>} />
                </div>
              </div>
            ))}
            {!experienceFields.fields.length ? (
              <p className="text-sm text-muted-foreground">{t("builder.noExperience")}</p>
            ) : null}
          </CardContent>
        </Card>
          </>
        ) : null}

        {(currentStep === "education" || currentStep === "projects" || currentStep === "extras") ? (
          <>
        {currentStep === "education" ? (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2">{t("builder.education")} <OptionalBadge /></span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  educationFields.append({
                    id: uid("edu"),
                    school: "",
                    degree: ""
                  })
                }
              >
                {t("builder.add")}
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {educationFields.fields.map((field, index) => (
              <div key={field.id} className="space-y-3 rounded-md border p-3">
                <div className="flex justify-end">
                  <Button type="button" variant="ghost" size="sm" onClick={() => educationFields.remove(index)}>
                    {t("builder.remove")}
                  </Button>
                </div>
                <div className="grid gap-2">
                  <Label>Education Level</Label>
                  <select
                    className="h-11 w-full rounded-md border bg-background px-3 text-sm"
                    value={educationPresets.includes(form.watch(`data.education.${index}.degree`)) ? form.watch(`data.education.${index}.degree`) : "Custom"}
                    onChange={(event) => {
                      if (event.target.value !== "Custom") {
                        form.setValue(`data.education.${index}.degree`, event.target.value, { shouldDirty: true, shouldValidate: true });
                      }
                    }}
                  >
                    {educationPresets.map((preset) => (
                      <option key={preset} value={preset}>{preset}</option>
                    ))}
                  </select>
                </div>
                <div className="grid gap-2">
                  <Label>Degree / Exam Name</Label>
                  <Input
                    placeholder="e.g. SSC, HSC, Honours in English"
                    aria-invalid={Boolean(getFieldMessage(`data.education.${index}.degree` as FieldPath<ResumeFormInput>))}
                    className={invalidFieldClass(`data.education.${index}.degree` as FieldPath<ResumeFormInput>)}
                    {...form.register(`data.education.${index}.degree`)}
                  />
                  <FieldError path={`data.education.${index}.degree` as FieldPath<ResumeFormInput>} />
                </div>
                <div className="grid gap-2">
                  <Input
                    placeholder="University of Colorado"
                    aria-invalid={Boolean(getFieldMessage(`data.education.${index}.school` as FieldPath<ResumeFormInput>))}
                    className={invalidFieldClass(`data.education.${index}.school` as FieldPath<ResumeFormInput>)}
                    {...form.register(`data.education.${index}.school`)}
                  />
                  <FieldError path={`data.education.${index}.school` as FieldPath<ResumeFormInput>} />
                </div>
                <Input placeholder="Denver, CO" {...form.register(`data.education.${index}.location`)} />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input placeholder="2015" {...form.register(`data.education.${index}.startDate`)} />
                  <Input placeholder="2019" {...form.register(`data.education.${index}.endDate`)} />
                </div>
                <div className="grid gap-2">
                  <Label>Result Point / Mark <OptionalBadge /></Label>
                  <div className="flex items-center gap-2">
                    <Input inputMode="decimal" placeholder="e.g. 4.50" {...form.register(`data.education.${index}.result`)} />
                    <span className="shrink-0 text-sm text-muted-foreground">out of</span>
                    <Input inputMode="decimal" placeholder="5.00" {...form.register(`data.education.${index}.resultTotal`)} />
                  </div>
                  <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-md border bg-background px-3 text-sm font-medium">
                    Show result point on CV
                    <input
                      type="checkbox"
                      className="h-5 w-5 accent-primary"
                      checked={Boolean(form.watch(`data.education.${index}.showResult`))}
                      onChange={(event) => form.setValue(`data.education.${index}.showResult`, event.target.checked, { shouldDirty: true })}
                    />
                  </label>
                  <OptionalNote />
                </div>
              </div>
            ))}
            {!educationFields.fields.length ? <p className="text-sm text-muted-foreground">{t("builder.noEducation")}</p> : null}
          </CardContent>
        </Card>
        ) : null}

        {currentStep === "education" ? (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2">{t("builder.certifications")} <OptionalBadge /></span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => certificationFields.append({ id: uid("cert"), name: "", issuer: "", issuedAt: "" })}
              >
                {t("builder.add")}
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {certificationFields.fields.map((field, index) => (
              <div key={field.id} className="space-y-3 rounded-md border p-3">
                <div className="flex justify-end">
                  <Button type="button" variant="ghost" size="sm" onClick={() => certificationFields.remove(index)}>
                    {t("builder.remove")}
                  </Button>
                </div>
                <div className="grid gap-2">
                  <Input
                    placeholder="Certified Scrum Product Owner"
                    aria-invalid={Boolean(getFieldMessage(`data.certifications.${index}.name` as FieldPath<ResumeFormInput>))}
                    className={invalidFieldClass(`data.certifications.${index}.name` as FieldPath<ResumeFormInput>)}
                    {...form.register(`data.certifications.${index}.name`)}
                  />
                  <FieldError path={`data.certifications.${index}.name` as FieldPath<ResumeFormInput>} />
                </div>
                <div className="grid gap-2">
                  <Input
                    placeholder="Scrum Alliance"
                    aria-invalid={Boolean(getFieldMessage(`data.certifications.${index}.issuer` as FieldPath<ResumeFormInput>))}
                    className={invalidFieldClass(`data.certifications.${index}.issuer` as FieldPath<ResumeFormInput>)}
                    {...form.register(`data.certifications.${index}.issuer`)}
                  />
                  <FieldError path={`data.certifications.${index}.issuer` as FieldPath<ResumeFormInput>} />
                </div>
                <Input placeholder="2023" {...form.register(`data.certifications.${index}.issuedAt`)} />
              </div>
            ))}
            {!certificationFields.fields.length ? <p className="text-sm text-muted-foreground">{t("builder.noCertifications")}</p> : null}
          </CardContent>
        </Card>
        ) : null}

        {currentStep === "projects" ? (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2">{t("builder.projects")} <OptionalBadge /></span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => projectFields.append({ id: uid("project"), name: "", description: "", highlights: [] })}
              >
                {t("builder.add")}
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {projectFields.fields.map((field, index) => (
              <div key={field.id} className="space-y-3 rounded-md border p-3">
                <div className="flex justify-end">
                  <Button type="button" variant="ghost" size="sm" onClick={() => projectFields.remove(index)}>
                    {t("builder.remove")}
                  </Button>
                </div>
                <div className="grid gap-2">
                  <Input
                    placeholder="Customer Onboarding Redesign"
                    aria-invalid={Boolean(getFieldMessage(`data.projects.${index}.name` as FieldPath<ResumeFormInput>))}
                    className={invalidFieldClass(`data.projects.${index}.name` as FieldPath<ResumeFormInput>)}
                    {...form.register(`data.projects.${index}.name`)}
                  />
                  <FieldError path={`data.projects.${index}.name` as FieldPath<ResumeFormInput>} />
                </div>
                <Input placeholder="https://johndoe.example.com/project" {...form.register(`data.projects.${index}.url`)} />
                <div className="grid gap-2">
                  <div className="flex gap-2">
                    <Textarea
                      placeholder="Redesigned the onboarding workflow and success metrics for a self-service product."
                      aria-invalid={Boolean(getFieldMessage(`data.projects.${index}.description` as FieldPath<ResumeFormInput>))}
                      className={invalidFieldClass(`data.projects.${index}.description` as FieldPath<ResumeFormInput>)}
                      {...form.register(`data.projects.${index}.description`)}
                    />
                    <AiSuggestButton id={`project-${index}-description`} label="Project description" value={form.watch(`data.projects.${index}.description`)} section="projects" onApply={(text) => form.setValue(`data.projects.${index}.description`, text, { shouldDirty: true, shouldValidate: true })} />
                  </div>
                  <FieldError path={`data.projects.${index}.description` as FieldPath<ResumeFormInput>} />
                </div>
                <div className="flex gap-2">
                  <Textarea
                    placeholder="Improved activation by 18%"
                    value={form.watch(`data.projects.${index}.highlights`).join("\n")}
                    onChange={(event) =>
                      form.setValue(
                        `data.projects.${index}.highlights`,
                        event.target.value.split("\n").map((item) => item.trim()).filter(Boolean)
                      )
                    }
                  />
                  <AiSuggestButton id={`project-${index}-highlights`} label="Project highlights" value={form.watch(`data.projects.${index}.highlights`).join("\n")} section="projects" onApply={(text) => form.setValue(`data.projects.${index}.highlights`, splitListText(text), { shouldDirty: true, shouldValidate: true })} />
                </div>
              </div>
            ))}
            {!projectFields.fields.length ? <p className="text-sm text-muted-foreground">{t("builder.noProjects")}</p> : null}
          </CardContent>
        </Card>
        ) : null}

        {currentStep === "projects" ? (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2">{t("builder.languages")} <OptionalBadge /></span>
              <span className="flex gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={!languageFields.fields.length}
                  onClick={() => form.setValue("data.languages", [], { shouldDirty: true, shouldValidate: true })}
                >
                  {t("builder.skipLanguages")}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => languageFields.append({ id: uid("lang"), name: "", proficiency: "" })}
                >
                  {t("builder.addManually")}
                </Button>
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2">
              <div className="flex items-center gap-2">
                <Label htmlFor="quick-language">{t("builder.quickAddLanguage")}</Label>
                <FieldHelp text={t("builder.languageHelp")} />
              </div>
              <select
                id="quick-language"
                className={quickSelectClass}
                defaultValue=""
                onChange={(event) => {
                  const language = event.target.value;
                  const exists = form.getValues("data.languages").some((item) => item.name.toLowerCase() === language.toLowerCase());
                  if (language && !exists) {
                    languageFields.append({ id: uid("lang"), name: language, proficiency: language === "Bangla" ? "Native" : language === "English" ? "Working Proficiency" : "Conversational" });
                  }
                  event.currentTarget.value = "";
                }}
              >
                <option value="">{t("builder.chooseLanguageToAdd")}</option>
                {languageOptions.map((language) => (
                  <option key={language} value={language}>{language}</option>
                ))}
              </select>
              <p className="text-xs text-muted-foreground">{t("builder.languagesNote")}</p>
            </div>
            {languageFields.fields.map((field, index) => (
              <div key={field.id} className="grid gap-3 rounded-md border p-3 sm:grid-cols-[1fr_1fr_auto]">
                <div className="grid gap-2">
                  <select
                    className={quickSelectClass}
                    value={languageOptions.includes(form.watch(`data.languages.${index}.name`)) ? form.watch(`data.languages.${index}.name`) : ""}
                    onChange={(event) => form.setValue(`data.languages.${index}.name`, event.target.value, { shouldDirty: true, shouldValidate: true })}
                  >
                    <option value="">{t("builder.chooseLanguage")}</option>
                    {languageOptions.map((language) => (
                      <option key={language} value={language}>{language}</option>
                    ))}
                  </select>
                  <Input
                    placeholder={t("builder.typeAnotherLanguage")}
                    aria-invalid={Boolean(getFieldMessage(`data.languages.${index}.name` as FieldPath<ResumeFormInput>))}
                    className={invalidFieldClass(`data.languages.${index}.name` as FieldPath<ResumeFormInput>)}
                    {...form.register(`data.languages.${index}.name`)}
                  />
                  <FieldError path={`data.languages.${index}.name` as FieldPath<ResumeFormInput>} />
                </div>
                <div className="grid gap-2">
                  <select
                    className={quickSelectClass}
                    value={languageProficiencyOptions.includes(form.watch(`data.languages.${index}.proficiency`)) ? form.watch(`data.languages.${index}.proficiency`) : ""}
                    onChange={(event) => form.setValue(`data.languages.${index}.proficiency`, event.target.value, { shouldDirty: true, shouldValidate: true })}
                  >
                    <option value="">{t("builder.chooseProficiency")}</option>
                    {languageProficiencyOptions.map((proficiency) => (
                      <option key={proficiency} value={proficiency}>{proficiency}</option>
                    ))}
                  </select>
                  <Input
                    placeholder={t("builder.typeAnotherProficiency")}
                    aria-invalid={Boolean(getFieldMessage(`data.languages.${index}.proficiency` as FieldPath<ResumeFormInput>))}
                    className={invalidFieldClass(`data.languages.${index}.proficiency` as FieldPath<ResumeFormInput>)}
                    {...form.register(`data.languages.${index}.proficiency`)}
                  />
                  <FieldError path={`data.languages.${index}.proficiency` as FieldPath<ResumeFormInput>} />
                  <p className="text-xs text-muted-foreground">{t("builder.proficiencyNote")}</p>
                </div>
                <Button type="button" variant="ghost" size="sm" onClick={() => languageFields.remove(index)}>
                  {t("builder.remove")}
                </Button>
              </div>
            ))}
            {!languageFields.fields.length ? <p className="text-sm text-muted-foreground">{t("builder.noLanguages")}</p> : null}
          </CardContent>
        </Card>
        ) : null}

        {currentStep === "extras" ? (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2">{t("builder.references")} <OptionalBadge /></span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => referenceFields.append({ id: uid("ref"), name: "", relation: "", contact: "" })}
              >
                {t("builder.add")}
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {referenceFields.fields.map((field, index) => (
              <div key={field.id} className="space-y-3 rounded-md border p-3">
                <div className="flex justify-end">
                  <Button type="button" variant="ghost" size="sm" onClick={() => referenceFields.remove(index)}>
                    {t("builder.remove")}
                  </Button>
                </div>
                <div className="grid gap-2">
                  <Input
                    placeholder="Jane Smith"
                    aria-invalid={Boolean(getFieldMessage(`data.references.${index}.name` as FieldPath<ResumeFormInput>))}
                    className={invalidFieldClass(`data.references.${index}.name` as FieldPath<ResumeFormInput>)}
                    {...form.register(`data.references.${index}.name`)}
                  />
                  <FieldError path={`data.references.${index}.name` as FieldPath<ResumeFormInput>} />
                </div>
                <div className="grid gap-2">
                  <Input
                    placeholder="Manager, Northstar Labs"
                    aria-invalid={Boolean(getFieldMessage(`data.references.${index}.relation` as FieldPath<ResumeFormInput>))}
                    className={invalidFieldClass(`data.references.${index}.relation` as FieldPath<ResumeFormInput>)}
                    {...form.register(`data.references.${index}.relation`)}
                  />
                  <FieldError path={`data.references.${index}.relation` as FieldPath<ResumeFormInput>} />
                </div>
                <div className="grid gap-2">
                  <Input
                    placeholder="jane.smith@example.com"
                    aria-invalid={Boolean(getFieldMessage(`data.references.${index}.contact` as FieldPath<ResumeFormInput>))}
                    className={invalidFieldClass(`data.references.${index}.contact` as FieldPath<ResumeFormInput>)}
                    {...form.register(`data.references.${index}.contact`)}
                  />
                  <FieldError path={`data.references.${index}.contact` as FieldPath<ResumeFormInput>} />
                </div>
              </div>
            ))}
            {!referenceFields.fields.length ? <p className="text-sm text-muted-foreground">{t("builder.noReferences")}</p> : null}
          </CardContent>
        </Card>
        ) : null}

        {currentStep === "extras" ? (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2">
                <ListPlus className="h-5 w-5" />
                {t("builder.extras")}
                <OptionalBadge />
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  customSectionFields.append({
                    id: uid("section"),
                    title: "",
                    fields: [{ id: uid("field"), label: "", value: "" }]
                  })
                }
              >
                {t("builder.addSection")}
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {customSectionFields.fields.map((section, sectionIndex) => {
              const sectionFields = customSections[sectionIndex]?.fields ?? [];

              return (
                <div key={section.id} className="space-y-3 rounded-md border p-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-[220px] flex-1 grid gap-2">
                      <Input
                        placeholder={t("builder.sectionTitlePh")}
                        aria-invalid={Boolean(getFieldMessage(`data.customSections.${sectionIndex}.title` as FieldPath<ResumeFormInput>))}
                        className={invalidFieldClass(`data.customSections.${sectionIndex}.title` as FieldPath<ResumeFormInput>)}
                        {...form.register(`data.customSections.${sectionIndex}.title`)}
                      />
                      <FieldError path={`data.customSections.${sectionIndex}.title` as FieldPath<ResumeFormInput>} />
                    </div>
                    <Button type="button" variant="ghost" size="sm" onClick={() => customSectionFields.remove(sectionIndex)}>
                      {t("builder.removeSection")}
                    </Button>
                  </div>

                  <div className="space-y-3">
                    {sectionFields.map((field, fieldIndex) => (
                      <div key={field.id} className="grid gap-3 rounded-md bg-secondary/40 p-3 sm:grid-cols-[0.8fr_1.2fr_auto]">
                        <div className="grid gap-2">
                          <Input
                            placeholder={t("builder.fieldLabelPh")}
                            aria-invalid={Boolean(getFieldMessage(`data.customSections.${sectionIndex}.fields.${fieldIndex}.label` as FieldPath<ResumeFormInput>))}
                            className={invalidFieldClass(`data.customSections.${sectionIndex}.fields.${fieldIndex}.label` as FieldPath<ResumeFormInput>)}
                            {...form.register(`data.customSections.${sectionIndex}.fields.${fieldIndex}.label`)}
                          />
                          <FieldError path={`data.customSections.${sectionIndex}.fields.${fieldIndex}.label` as FieldPath<ResumeFormInput>} />
                        </div>
                        <div className="grid gap-2">
                          <div className="flex gap-2">
                            <Textarea
                              placeholder={t("builder.fieldValuePh")}
                              aria-invalid={Boolean(getFieldMessage(`data.customSections.${sectionIndex}.fields.${fieldIndex}.value` as FieldPath<ResumeFormInput>))}
                              className={invalidFieldClass(`data.customSections.${sectionIndex}.fields.${fieldIndex}.value` as FieldPath<ResumeFormInput>)}
                              {...form.register(`data.customSections.${sectionIndex}.fields.${fieldIndex}.value`)}
                            />
                            <AiSuggestButton id={`custom-${sectionIndex}-${fieldIndex}-value`} label="Custom field value" value={form.watch(`data.customSections.${sectionIndex}.fields.${fieldIndex}.value`)} section="other" onApply={(text) => form.setValue(`data.customSections.${sectionIndex}.fields.${fieldIndex}.value`, text, { shouldDirty: true, shouldValidate: true })} />
                          </div>
                          <FieldError path={`data.customSections.${sectionIndex}.fields.${fieldIndex}.value` as FieldPath<ResumeFormInput>} />
                        </div>
                        <Button type="button" variant="ghost" size="sm" onClick={() => removeCustomField(sectionIndex, fieldIndex)}>
                          {t("builder.remove")}
                        </Button>
                      </div>
                    ))}
                  </div>

                  <Button type="button" variant="outline" size="sm" onClick={() => addCustomField(sectionIndex)}>
                    {t("builder.addField")}
                  </Button>
                </div>
              );
            })}
            {!customSectionFields.fields.length ? (
              <p className="text-sm text-muted-foreground">
                Add custom sections for awards, publications, volunteer work, availability, or any other CV details.
              </p>
            ) : null}
          </CardContent>
        </Card>
        ) : null}
          </>
        ) : null}

        {currentStep === "template" ? (
          <Card>
            <CardHeader className="px-4 pb-2 pt-4 sm:px-6 sm:pb-4 sm:pt-6">
              <CardTitle className="flex items-center gap-2">
                <LayoutTemplate className="h-5 w-5" />
                {t("builder.chooseTemplate")}
                <FieldHelp text={t("builder.templateHelp")} />
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 px-4 pb-4 sm:px-6 sm:pb-6">
              <p className="hidden text-sm text-muted-foreground sm:block">
                Templates and layouts are now one choice. Browse with the arrows and your preview updates instantly.
              </p>
              <TemplateCarousel
                templates={templates}
                selectedId={selectedTemplateId}
                previewData={displayPreviewData}
                onSelect={(template) => selectTemplate(template.id)}
              />
            </CardContent>
          </Card>
        ) : null}

        {currentStep === "signature" ? (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileSignature className="h-5 w-5" />
                {t("builder.signature")} <OptionalBadge />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3">
                <div className="flex items-center gap-2">
                  <Label>{t("builder.signature")}</Label>
                  <OptionalBadge />
                  <FieldHelp text={t("builder.signatureHelp")} />
                </div>
                <p className="text-xs text-muted-foreground">{t("builder.signatureNote")}</p>
                <Input placeholder={t("builder.typedSignaturePh")} {...form.register("data.customization.signatureText")} />
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="grid gap-2">
                    <Label htmlFor="signature-font">{t("builder.signatureFont")}</Label>
                    <select
                      id="signature-font"
                      className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                      value={signatureFont ?? "script"}
                      onChange={(event) =>
                        form.setValue(
                          "data.customization.signatureFont",
                          event.target.value as "script" | "handwriting" | "classic" | "clean",
                          { shouldDirty: true, shouldValidate: true }
                        )
                      }
                    >
                      {signatureFontOptions.map((option) => (
                        <option key={option.id} value={option.id}>
                          {t(`builder.signatureFont.${option.id}` as TranslationKey)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="grid gap-2">
                    <Label>{t("builder.signatureSize")}</Label>
                    <div className="grid grid-cols-3 gap-2">
                      {signatureSizeOptions.map((option) => (
                        <Button
                          key={option.id}
                          type="button"
                          variant={signatureSize === option.id ? "secondary" : "outline"}
                          size="sm"
                          onClick={() =>
                            form.setValue("data.customization.signatureSize", option.id, {
                              shouldDirty: true,
                              shouldValidate: true
                            })
                          }
                        >
                          {t(`builder.signatureSize.${option.id}` as TranslationKey)}
                        </Button>
                      ))}
                    </div>
                  </div>
                </div>
                {form.watch("data.customization.signatureText") ? (
                  <div className="rounded-md border bg-secondary/30 p-3">
                    <p
                      className="leading-none"
                      style={{
                        fontFamily: signatureFontOptions.find((option) => option.id === (signatureFont ?? "script"))?.fontFamily,
                        fontSize: signatureSize === "large" ? "28px" : signatureSize === "medium" ? "23px" : "19px",
                        fontStyle: signatureFont === "clean" ? "italic" : undefined
                      }}
                    >
                      {form.watch("data.customization.signatureText")}
                    </p>
                  </div>
                ) : null}
                <div className="flex flex-wrap items-center gap-2">
                  <Button asChild type="button" variant="outline">
                    <label>
                      <FileSignature className="h-4 w-4" />
                      {t("builder.uploadSignature")}
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="sr-only"
                        onChange={(event) => uploadSignature(event.target.files?.[0])}
                      />
                    </label>
                  </Button>
                  {signatureImage ? (
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => form.setValue("data.customization.signatureImage", "", { shouldDirty: true })}
                    >
                      <X className="h-4 w-4" />
                      {t("builder.remove")}
                    </Button>
                  ) : null}
                </div>
                {signatureImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={signatureImage} alt={t("builder.signaturePreviewAlt")} className="h-14 max-w-[220px] rounded-md border object-contain p-2" />
                ) : null}
              </div>
            </CardContent>
          </Card>
        ) : null}

        {currentStep === "customize" && customizeChoice !== "yes" ? (
          <Card>
            <CardHeader>
              <CardTitle>{t("builder.customizeQuestion")}</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setCustomizeChoice("yes")}
                className="flex min-h-[120px] flex-col items-start justify-between rounded-lg border bg-background p-4 text-left transition-colors hover:border-primary"
              >
                <Palette className="h-6 w-6 text-primary" />
                <span>
                  <span className="block text-base font-semibold">{t("builder.yesCustomize")}</span>
                  <span className="mt-1 block text-sm text-muted-foreground">{t("builder.yesCustomizeDesc")}</span>
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setCustomizeChoice("no");
                  goToStep("review");
                }}
                className="flex min-h-[120px] flex-col items-start justify-between rounded-lg border bg-background p-4 text-left transition-colors hover:border-primary"
              >
                <Download className="h-6 w-6 text-primary" />
                <span>
                  <span className="block text-base font-semibold">{t("builder.noDownload")}</span>
                  <span className="mt-1 block text-sm text-muted-foreground">{t("builder.noDownloadDesc")}</span>
                </span>
              </button>
            </CardContent>
          </Card>
        ) : null}

        {currentStep === "customize" && customizeChoice === "yes" ? (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Palette className="h-5 w-5" />
                {t("builder.design")}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid gap-3">
                <Label>{t("builder.accentColor")}</Label>
                <div className="flex flex-wrap gap-2">
                  {colorOptions.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => form.setValue("data.customization.accentColor", color, { shouldDirty: true, shouldValidate: true })}
                      className={cn(
                        "h-10 w-10 rounded-md border transition-transform hover:scale-105",
                        accentColor === color && "ring-2 ring-primary ring-offset-2"
                      )}
                      style={{ backgroundColor: color }}
                      aria-label={`${t("builder.useColorPrefix")}${color}${t("builder.useColorSuffix")}`}
                    />
                  ))}
                  <Input
                    type="color"
                    value={accentColor || "#0f766e"}
                    onChange={(event) => form.setValue("data.customization.accentColor", event.target.value, { shouldDirty: true, shouldValidate: true })}
                    className="h-10 w-16 p-1"
                    aria-label={t("builder.customAccentColor")}
                  />
                </div>
              </div>

              <div className="grid gap-3">
                <Label>{t("builder.fontColor")}</Label>
                <div className="flex flex-wrap gap-2">
                  {textColorOptions.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => form.setValue("data.customization.textColor", color, { shouldDirty: true, shouldValidate: true })}
                      className={cn(
                        "h-10 w-10 rounded-md border transition-transform hover:scale-105",
                        textColor === color && "ring-2 ring-primary ring-offset-2"
                      )}
                      style={{ backgroundColor: color }}
                      aria-label={`${t("builder.useFontColorPrefix")}${color}${t("builder.useFontColorSuffix")}`}
                    />
                  ))}
                  <Input
                    type="color"
                    value={textColor || "#111827"}
                    onChange={(event) => form.setValue("data.customization.textColor", event.target.value, { shouldDirty: true, shouldValidate: true })}
                    className="h-10 w-16 p-1"
                    aria-label={t("builder.customFontColor")}
                  />
                </div>
              </div>

              <div className="grid gap-3">
                <Label>{t("builder.headingColor")}</Label>
                <div className="flex flex-wrap gap-2">
                  {headingColorOptions.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => form.setValue("data.customization.headingColor", color, { shouldDirty: true, shouldValidate: true })}
                      className={cn(
                        "h-10 w-10 rounded-md border transition-transform hover:scale-105",
                        headingColor === color && "ring-2 ring-primary ring-offset-2"
                      )}
                      style={{ backgroundColor: color }}
                      aria-label={`${t("builder.useHeadingColorPrefix")}${color}${t("builder.useHeadingColorSuffix")}`}
                    />
                  ))}
                  <Input
                    type="color"
                    value={headingColor || "#334155"}
                    onChange={(event) => form.setValue("data.customization.headingColor", event.target.value, { shouldDirty: true, shouldValidate: true })}
                    className="h-10 w-16 p-1"
                    aria-label={t("builder.customHeadingColor")}
                  />
                </div>
              </div>

              <div className="grid gap-3">
                <Label>{t("builder.font")}</Label>
                <div className="grid gap-2 sm:grid-cols-2">
                  {fontOptions.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => form.setValue("data.customization.fontFamily", option.id, { shouldDirty: true, shouldValidate: true })}
                      className={cn(
                        "rounded-md border bg-background p-3 text-left text-sm transition-colors hover:border-primary",
                        fontFamily === option.id && "border-primary bg-secondary"
                      )}
                    >
                      <span className="flex items-center gap-2 font-medium">
                        <Type className="h-4 w-4" />
                        {option.title}
                      </span>
                      <span className="mt-1 block text-xs text-muted-foreground">{t(`builder.font.${option.id}.desc` as TranslationKey)}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-3">
                <Label>{t("builder.fontBoldness")}</Label>
                <div className="grid gap-2 sm:grid-cols-3">
                  {fontWeightOptions.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => form.setValue("data.customization.fontWeight", option.id, { shouldDirty: true, shouldValidate: true })}
                      className={cn(
                        "rounded-md border bg-background p-3 text-left text-sm transition-colors hover:border-primary",
                        fontWeight === option.id && "border-primary bg-secondary"
                      )}
                    >
                      <span className={cn("block", option.id === "medium" && "font-medium", option.id === "bold" && "font-bold")}>
                        {t(`builder.fontWeight.${option.id}` as TranslationKey)}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

            </CardContent>
          </Card>
        ) : null}

        {currentStep === "review" && saveMode === "resume" ? (
          <Card>
            <CardHeader>
              <CardTitle>{t("builder.shareCv")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {shareUrl ? (
                <p className="break-all rounded-lg border bg-secondary/40 p-3 text-sm font-medium">{shareUrl}</p>
              ) : null}
              <p className="text-sm leading-6 text-muted-foreground">
                {shareUrl ? t("builder.shareCvReady") : resumeId || serverAutosaveIdRef.current ? t("builder.shareCvPrivacy") : t("builder.shareCvSaveFirst")}
              </p>
              {canSave && (resumeId || serverAutosaveIdRef.current) ? (
                <Button
                  type="button"
                  size="lg"
                  className="h-12 w-full rounded-full"
                  disabled={isPublishingShare}
                  onClick={async () => {
                    const targetId = resumeId ?? serverAutosaveIdRef.current;
                    if (!targetId) return;
                    setIsPublishingShare(true);
                    try {
                      const response = await fetch(`/api/resumes/${targetId}/publish`, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({})
                      });
                      const body = await response.json().catch(() => null);
                      if (!response.ok || !body?.share?.slug) {
                        setMessage(typeof body?.error === "string" ? body.error : t("builder.shareCvFailed"));
                        return;
                      }
                      const path = body.share.useUsernamePath && body.share.username ? `/${body.share.username}` : `/cv/${body.share.slug}`;
                      setShareUrl(`${window.location.origin}${path}`);
                    } catch {
                      setMessage(t("builder.shareCvFailed"));
                    } finally {
                      setIsPublishingShare(false);
                    }
                  }}
                >
                  {isPublishingShare ? t("builder.shareCvPublishing") : shareUrl ? t("builder.shareCvUpdate") : t("builder.shareCvPublish")}
                </Button>
              ) : null}
              {!shareUrl ? (
                <p className="text-sm text-muted-foreground">{t("builder.shareSite")}</p>
              ) : null}
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {(() => {
                  const url = shareUrl || "https://buildcv.online";
                  const text = shareUrl ? `Assalamu Alaikum, here is my CV: ${url}` : "I made my CV with BuildCV.online";
                  return [
                    ["WhatsApp", `https://wa.me/?text=${encodeURIComponent(text)}`, "bg-[#25D366] text-white"],
                    ["Facebook", `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, "bg-[#1877F2] text-white"],
                    ["Telegram", `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`, "bg-[#229ED9] text-white"],
                    ["LinkedIn", `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`, "bg-[#0A66C2] text-white"],
                    ["X (Twitter)", `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`, "bg-black text-white"]
                  ].map(([label, href, cls]) => (
                    <a key={label} href={href} target="_blank" rel="noreferrer" className={`flex h-11 items-center justify-center rounded-full text-sm font-bold ${cls}`}>
                      {label}
                    </a>
                  ));
                })()}
                <button
                  type="button"
                  className="flex h-11 items-center justify-center rounded-full border text-sm font-bold"
                  onClick={async () => {
                    const url = shareUrl || "https://buildcv.online";
                    const shareData = { title: "My CV — BuildCV.online", text: shareUrl ? "Here is my CV" : "I made my CV with BuildCV.online", url };
                    if (navigator.share) { await navigator.share(shareData).catch(() => undefined); }
                    else { await navigator.clipboard.writeText(url).catch(() => undefined); setMessage(t("builder.shareCvCopied")); }
                  }}
                >
                  {t("builder.shareCvMore")}
                </button>
              </div>
            </CardContent>
          </Card>
        ) : null}

        {currentStep === "review" && (layout === "political" || layout === "ncp-political" || politicalPositions.some((position) => position.en === translatePoliticalPosition(form.watch("data.politicalProfile.applyingPosition")))) ? (
          <Card>
            <CardHeader>
              <CardTitle>CV Complete — Send CV?</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="leading-7 text-muted-foreground">
                Do you want to send your CV to <strong className="text-foreground">contact@tareqreza.com</strong>?
              </p>
              {sendCvChoice === null ? (
                <div className="grid grid-cols-2 gap-3">
                  <Button type="button" size="lg" className="h-12 rounded-full" onClick={() => setSendCvChoice("yes")}>
                    Yes, send CV
                  </Button>
                  <Button type="button" size="lg" variant="outline" className="h-12 rounded-full" onClick={() => setSendCvChoice("no")}>
                    No
                  </Button>
                </div>
              ) : sendCvChoice === "yes" ? (
                <div className="space-y-3">
                  <ol className="list-decimal space-y-2 pl-5 leading-7 text-muted-foreground">
                    <li>Tap <strong className="text-foreground">Download PDF</strong> first.</li>
                    <li>Tap <strong className="text-foreground">Open Email App</strong> — your device email will open with address, subject and message ready.</li>
                    <li>Attach the downloaded PDF file manually, then press Send.</li>
                  </ol>
                  <p className="text-xs text-muted-foreground">
                    Email apps do not allow websites to attach files automatically, so please attach the downloaded CV yourself.
                  </p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Button type="button" size="lg" variant="outline" className="h-12 rounded-full" onClick={downloadPdf}>
                      <Download className="h-4 w-4" />
                      1. Download PDF
                    </Button>
                    <a
                      href={`mailto:contact@tareqreza.com?subject=${encodeURIComponent(`CV Submission — ${form.watch("data.personalInfo.fullName") || "Candidate"}${form.watch("data.politicalProfile.applyingPosition") ? ` — ${displayPoliticalPosition(form.watch("data.politicalProfile"))}` : ""}`)}&body=${encodeURIComponent(`Assalamu Alaikum,\n\nI am submitting my CV for the position${form.watch("data.politicalProfile.applyingPosition") ? ` of ${displayPoliticalPosition(form.watch("data.politicalProfile"))}` : ""} in the NCP UAE Convening Committee.\n\nName: ${form.watch("data.personalInfo.fullName") || ""}\nMobile: ${form.watch("data.personalInfo.phone") || ""}\n\nMy CV PDF is attached.\n\nThank you.`)}`}
                      className="flex h-12 items-center justify-center rounded-full bg-primary px-6 text-sm font-bold text-primary-foreground"
                    >
                      2. Open Email App
                    </a>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  OK. You can download your CV below and send it later to contact@tareqreza.com before 19 December 2026, 11:59 PM (UAE time).
                </p>
              )}
            </CardContent>
          </Card>
        ) : null}

        {currentStep === "review" ? (
          <>
        {aiEnabled ? (
        <AiEnhancementPanel
          data={previewData}
          targetRole={form.watch("data.personalInfo.headline")}
          onApplySection={applyAiSection}
          onApplySkills={applyAiSkills}
          onApplyBullets={applyAiBullets}
          onApplyResume={applyAiData}
          onApplyLayout={applyAiLayout}
        />
        ) : null}

        {runtimeConfig.features.ats ? (
          <AtsPanel data={previewData} resumeId={resumeId} canUse />
        ) : null}

        {runtimeConfig.features.coverLetters ? (
          <CoverLetterPanel data={previewData} resumeId={resumeId} canUse />
        ) : null}
          </>
        ) : null}
        </div>

                {saveMode === "resume" ? (
                <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm md:hidden" role="status">
          <span className={cn("flex items-center gap-1.5 font-medium", autosaveStatus === "error" ? "text-destructive" : "text-primary")}>
            {autosaveStatus === "saved" && !isPending ? <Check className="h-4 w-4" /> : null}
            {isPending || autosaveStatus === "saving" ? t("builder.autosave.saving") : autosaveStatus === "error" ? t("builder.autosave.error") : t("builder.autosave.saved")}
          </span>
          <span aria-hidden="true" className="h-4 w-px bg-border" />
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <ShieldCheck className="h-4 w-4" />
            {t("builder.autosaveEnabled")}
          </span>
        </div>
                ) : null}
                {saveMode === "resume" ? (
                <div className="hidden items-center justify-between gap-2 rounded-full border bg-card px-4 py-2 text-xs text-muted-foreground shadow-sm md:flex">
          <span className="flex items-center gap-1.5 font-medium">
            {autosaveStatus === "saved" && !isPending ? <Check className="h-3.5 w-3.5 text-primary" /> : null}
            {isPending || autosaveStatus === "saving" ? t("builder.autosave.saving") : autosaveStatus === "error" ? t("builder.autosave.error") : t("builder.autosave.saved")}
          </span>
          <span className="hidden sm:block">{t(`step.${activeStep.id}` as TranslationKey)} · {progressPercentage}%</span>
        </div>
                ) : null}

        <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-2 border-t bg-card/95 px-3 pb-[calc(12px+env(safe-area-inset-bottom))] pt-3 shadow-[0_-2px_16px_rgba(0,0,0,0.08)] backdrop-blur md:sticky md:inset-x-auto md:bottom-3 md:z-20 md:gap-3 md:rounded-2xl md:border md:p-3 md:shadow-lg">
          <div className="hidden min-w-0 md:block">
            <p className="text-sm font-semibold">{t(`step.${activeStep.id}` as TranslationKey)}</p>
            <p className="text-xs text-muted-foreground">{progressPercentage}{t("builder.progressCompleteSuffix")}</p>
          </div>
          <div className="flex w-full gap-2 md:w-auto">
            <Button
              type="button"
              variant="outline"
              onClick={goPrevious}
              disabled={currentStepIndex <= 0}
              className="h-12 flex-1 md:h-11 md:min-w-[104px] md:flex-none"
            >
              <ChevronLeft className="h-4 w-4" />
              {t("builder.back")}
            </Button>
            {activeStep.optional ? (
              <Button type="button" variant="outline" onClick={skipCurrentStep} className="h-12 flex-1 md:h-11 md:min-w-[104px] md:flex-none">
                {t("builder.skip")}
              </Button>
            ) : null}
            {currentStep !== "review" ? (
              <Button type="button" onClick={goNext} className="h-12 flex-1 md:h-11 md:min-w-[132px] md:flex-none">
                <span className="md:hidden">{t("builder.continue")}</span>
                <span className="hidden md:inline">{t("builder.next")}</span>
                <ArrowRight className="h-4 w-4 md:hidden" />
                <ChevronRight className="hidden h-4 w-4 md:block" />
              </Button>
            ) : (
              <Button type="button" onClick={downloadPdf} className="h-12 flex-1 md:h-11 md:min-w-[132px] md:flex-none xl:hidden">
                <Download className="h-4 w-4" />
                {t("builder.download")}
              </Button>
            )}
          </div>
        </div>

        {message ? <p className="rounded-md bg-secondary p-3 text-sm">{message}</p> : null}
        {aiFieldError ? (
          <p className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
            {aiFieldError} {t("builder.aiOfflineNote")}
          </p>
        ) : null}

        <div className={cn("flex flex-wrap gap-2", currentStep !== "review" && "hidden xl:flex")}>
          {canSave && saveMode === "resume" ? (
            <Button type="button" variant="outline" onClick={applyProfile}>
              {t("builder.applyProfile")}
            </Button>
          ) : null}
          {canSave && saveMode === "resume" ? (
            <Button type="button" variant="outline" onClick={updateProfileFromCurrentResume}>
              {t("builder.updateProfile")}
            </Button>
          ) : null}
          <Button type="button" variant="outline" onClick={downloadPdf}>
            <Download className="h-4 w-4" />
            {t("builder.download")}
          </Button>
          {canSave ? (
            <Button type="submit" disabled={isPending}>
              <Save className="h-4 w-4" />
              {saveMode === "profile" ? t("builder.saveProfile") : resumeId ? t("builder.update") : t("builder.save")}
            </Button>
          ) : currentStep === "review" && saveMode === "resume" ? (
            <Button type="button" onClick={openAccountReminder}>
              <Save className="h-4 w-4" />
              {t("builder.saveOnline")}
            </Button>
          ) : null}
        </div>
      </form>

      <div id="resume-preview" className={cn("scroll-mt-32 xl:sticky xl:top-20 xl:block xl:self-start", currentStep !== "review" && "hidden", currentStep === "review" && "md:order-first xl:order-none")}>
        <div className="mb-2 flex items-center justify-between gap-2">
          <p className="text-sm font-semibold">{t("builder.preview")}</p>
          <div className="flex items-center gap-2">
            <label className="flex items-center gap-1 rounded-full border bg-background px-2 shadow-sm">
              <ZoomIn className="h-4 w-4 text-muted-foreground" />
              <select
                aria-label={t("builder.previewZoom")}
                className="h-9 bg-transparent text-sm font-medium outline-none"
                value={previewZoom}
                onChange={(event) => setPreviewZoom(Number(event.target.value))}
              >
                {[50, 75, 100, 125, 150].map((zoom) => (
                  <option key={zoom} value={zoom}>{zoom}%</option>
                ))}
              </select>
            </label>
            <button
              type="button"
              onClick={() => setIsPreviewOpen(true)}
              aria-label="Open large preview"
              className="flex h-10 w-10 items-center justify-center rounded-full border bg-background shadow-sm"
            >
              <Maximize2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={downloadPdf}
              aria-label={t("builder.printDownload")}
              className="flex h-10 w-10 items-center justify-center rounded-full border bg-background shadow-sm"
            >
              <Printer className="h-4 w-4" />
            </button>
          </div>
        </div>
        <ScaledResumePage zoom={previewZoom / 100} className="rounded-xl border bg-white shadow-sm">
          <ResumePreview data={displayPreviewData} layout={layout} />
        </ScaledResumePage>
      </div>

      <button
        type="button"
        onClick={() => setIsPreviewOpen(true)}
        aria-label="Open large CV preview"
        className={cn("fixed bottom-24 right-3 z-40 hidden min-h-11 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-xl md:flex xl:hidden", currentStep === "review" && "md:hidden")}
      >
        <Maximize2 className="h-4 w-4" />
        {t("builder.preview")}
      </button>

      <Dialog
        open={isPreviewOpen}
        onOpenChange={(open) => {
          setIsPreviewOpen(open);
          if (!open) setDialogZoom(1);
        }}
      >
        <DialogContent className="h-[94dvh] w-[min(96vw,860px)] grid-rows-[auto_auto_minmax(0,1fr)] overflow-hidden p-3 sm:p-5 max-md:inset-0 max-md:h-[100dvh] max-md:max-h-none max-md:w-full max-md:translate-x-0 max-md:translate-y-0 max-md:rounded-none max-md:border-0 max-md:pb-[calc(12px+env(safe-area-inset-bottom))]">
          <div className="flex items-center justify-between gap-3 pr-10">
            <DialogTitle className="text-lg">{t("builder.preview")}</DialogTitle>
            <Button type="button" size="sm" onClick={downloadPdf}>
              <Download className="h-4 w-4" />
              {t("builder.download")}
            </Button>
          </div>
          <DialogDescription className="sr-only">Large CV preview</DialogDescription>
          <div className="flex items-center justify-center gap-2" role="group" aria-label={t("builder.previewZoom")}>
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => setDialogZoom((zoom) => Math.max(1, zoom - 0.5))}
              disabled={dialogZoom <= 1}
              aria-label={t("builder.zoomOut")}
              title={t("builder.zoomOut")}
            >
              <ZoomOut className="h-4 w-4" />
            </Button>
            <Button type="button" variant="outline" size="sm" className="min-w-24" onClick={() => setDialogZoom(1)} title={t("builder.zoomFit")}>
              {dialogZoom === 1 ? t("builder.zoomFit") : `${Math.round(dialogZoom * 100)}%`}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => setDialogZoom((zoom) => Math.min(3, zoom + 0.5))}
              disabled={dialogZoom >= 3}
              aria-label={t("builder.zoomIn")}
              title={t("builder.zoomIn")}
            >
              <ZoomIn className="h-4 w-4" />
            </Button>
          </div>
          <ScaledResumePage zoom={dialogZoom} className="h-full rounded-lg border bg-white">
            <ResumePreview data={displayPreviewData} layout={layout} />
          </ScaledResumePage>
        </DialogContent>
      </Dialog>


    </div>
  );
}
