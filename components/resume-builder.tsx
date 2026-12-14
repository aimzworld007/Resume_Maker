"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, useTransition, type FormEvent } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  BarChart3,
  Briefcase,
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
  Type,
  Users,
  UserPlus,
  Wand2,
  X
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useFieldArray, useForm, useWatch, type FieldPath } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { AiEnhancementPanel } from "@/components/ai-enhancement-panel";
import { ProfilePhotoCropDialog } from "@/components/profile-photo-crop-dialog";
import { PdfThankYouDialog } from "@/components/pdf-thank-you-dialog";
import { ResumePreview } from "@/components/resume-preview";
import { TemplateCarousel } from "@/components/template-carousel";
import { resumeCreateSchema, ResumeFormInput } from "@/schemas/resume";
import { emptyResumeData, ResumeData, ResumeLayout, TemplateSummary } from "@/types/resume";
import { cn } from "@/lib/utils";
import { getLayoutForTemplate } from "@/lib/template-layout";
import { getActiveDraft, upsertLocalDraft } from "@/lib/resume-drafts";
import { buildResumePdfFilename, buildResumeTitle } from "@/lib/resume-title";
import { johnDoeResumeData } from "@/lib/sample-resume";
import professionPresets from "@/lib/profession-presets.json";
import { useLanguage, type TranslationKey } from "@/lib/i18n";

const AtsPanel = dynamic(() => import("@/components/ats-panel").then((mod) => mod.AtsPanel), {
  ssr: false,
  loading: () => <p className="rounded-md bg-secondary p-3 text-sm text-muted-foreground">Loading ATS tools...</p>
});

const CoverLetterPanel = dynamic(() => import("@/components/cover-letter-panel").then((mod) => mod.CoverLetterPanel), {
  ssr: false,
  loading: () => <p className="rounded-md bg-secondary p-3 text-sm text-muted-foreground">Loading cover letter tools...</p>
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
  { id: "profile", title: "Personal", icon: PencilLine, optional: false },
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
    personalDetails.passportNo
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
  "Native / Bilingual",
  "Fluent",
  "Professional working",
  "Conversational",
  "Basic",
  "Beginner"
];

const skillPresetGroups = [
  { id: "general", title: "General Professional", skills: ["Communication", "Teamwork", "Problem Solving", "Time Management"] },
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
  summary: ["data.summary"],
  experience: ["data.experience"],
  education: ["data.education"],
  projects: [],
  extras: [],
  template: [],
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
    layout: initialValues.layout ?? layout,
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
  const [customizeChoice, setCustomizeChoice] = useState<"yes" | "no" | null>(null);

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
    setMessage(draft.serverId ? "Synced draft restored." : "Local draft restored.");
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
    }, runtimeConfig.limits.autosaveDebounceMs);

    return () => window.clearTimeout(timeout);
  }, [data, form, layout, runtimeConfig.features.guestDrafts, runtimeConfig.limits.autosaveDebounceMs, runtimeConfig.limits.guestDrafts, saveMode, templateId, title]);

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
      try {
        const targetId = serverAutosaveIdRef.current;
        const response = await fetch(targetId ? `/api/resumes/${targetId}` : "/api/resumes", {
          method: targetId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: payload
        });
        const body = await readJsonResponse(response);

        if (response.ok && body?.resume?.id) {
          serverAutosaveIdRef.current = body.resume.id;
          localDraftServerIdRef.current = body.resume.id;
          serverAutosaveBodyRef.current = payload;
          saveCurrentLocalDraft();

          if (!resumeId && !serverAutosaveUrlSyncedRef.current) {
            serverAutosaveUrlSyncedRef.current = true;
            router.replace(`/builder/${body.resume.id}?step=${currentStep}`);
          }
        }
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
    setMessage("AI draft generated. Review it, pick a layout, then download or save.");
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
        throw new Error(body.error ?? "Unable to import this CV.");
      }

      applyImportedData(body.data as ResumeData, source, body.extractedCharacters);
    } catch (error) {
      setImportError(error instanceof Error ? error.message : "Unable to import this CV.");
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
    setMessage(`${preset.title} profile applied. You can edit the summary and skills.`);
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
      setMessage("Summary rewritten.");
      return;
    }

    if (section === "skills") {
      form.setValue("data.skills", splitListText(text), { shouldDirty: true, shouldValidate: true });
      setMessage("Skills rewritten.");
      return;
    }

    if (section === "experience") {
      const bullets = splitListText(text);
      if (bullets.length) applyAiBullets(bullets);
      return;
    }

    setMessage("AI rewrite ready. Copy the result into the section you want to update.");
  }

  function applyAiSkills(skills: string[]) {
    form.setValue("data.skills", mergeUniqueValues(form.getValues("data.skills"), skills), {
      shouldDirty: true,
      shouldValidate: true
    });
    setMessage("ATS keywords added to skills.");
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
    setMessage("AI bullets added to experience.");
  }

  function applyAiLayout(nextLayout: ResumeLayout, rationale?: string) {
    changeLayout(nextLayout);
    const template = templates.find((item) => getLayoutForTemplate(item.slug) === nextLayout);
    if (template) {
      form.setValue("templateId", template.id, { shouldDirty: true, shouldValidate: true });
    }
    setMessage(rationale ?? "Template recommendation applied.");
  }

  function stepIndex(stepId = currentStep) {
    return builderSteps.findIndex((step) => step.id === stepId);
  }

  function getFieldMessage(path: FieldPath<ResumeFormInput>) {
    const state = form.getFieldState(path, form.formState);
    const message = state.error?.message;

    return state.invalid ? (typeof message === "string" ? message : "This field is required.") : "";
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
          setAiFieldError(body?.error ?? "AI suggestion is unavailable. Continue manually and try again later.");
          return;
        }
        if (body?.text) {
          onApply(body.text);
          setMessage(`${label} suggestion applied. Review it before saving or downloading.`);
        } else {
          setAiFieldError("AI did not return a usable suggestion. Continue manually and try again later.");
        }
      } catch {
        setAiFieldError("AI suggestion is unavailable. Continue manually and try again later.");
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
        <span className="hidden sm:inline">{hasText(value) ? "Improve" : "Auto-fill"}</span>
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

  function goNext() {
    if (currentStep === "start" && !startingPoint) {
      setMessage("Choose Import existing CV or Select profession to continue.");
      return;
    }
    const next = builderSteps[Math.min(stepIndex() + 1, builderSteps.length - 1)];
    goToStep(next.id);
  }

  function goPrevious() {
    const previous = builderSteps[Math.max(stepIndex() - 1, 0)];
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
      setMessage("Profile photo must be a JPG, PNG, or WebP file.");
      return;
    }
    if (file.size > 8_000_000) {
      setMessage("Profile photo must be under 8 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setPhotoCropSource(String(reader.result));
      setIsPhotoCropOpen(true);
      setMessage("Adjust the crop, then save the profile photo.");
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
      setMessage("Cropped profile photo added to this CV. Create an account later to keep it for editing and sharing.");
      return;
    }

    setMessage("Uploading profile photo...");
    const blob = await fetch(photoDataUrl).then((response) => response.blob());
    const formData = new FormData();
    formData.set("photo", blob, "profile-photo.jpg");
    const response = await fetch("/api/account/photo", {
      method: "PUT",
      body: formData
    });
    const body = await response.json().catch(() => null);
    if (!response.ok || !body?.photo) {
      setMessage(body?.error ?? "Unable to upload the profile photo.");
      return;
    }

    form.setValue("data.personalInfo.photo", body.photo, {
      shouldDirty: true,
      shouldValidate: true
    });
    setPhotoCropSource(body.photo);
    setMessage("Cropped profile photo added to your CV.");
  }

  async function removePhoto() {
    if (saveMode === "profile" && photo) {
      const response = await fetch("/api/account/photo", { method: "DELETE" });
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        setMessage(body?.error ?? "Unable to remove the profile photo.");
        return;
      }
    }

    form.setValue("data.personalInfo.photo", "", { shouldDirty: true });
    setPhotoCropSource("");
    setMessage("Profile photo removed.");
  }

  function uploadSignature(file?: File) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setMessage("Please upload an image file for the signature.");
      return;
    }
    if (file.size > 800_000) {
      setMessage("Signature image must be under 800 KB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      form.setValue("data.customization.signatureImage", String(reader.result), {
        shouldDirty: true,
        shouldValidate: true
      });
      setMessage("Signature added to your CV.");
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
          setMessage(body?.error ?? "Unable to save profile.");
          return;
        }

        setMessage("Profile saved.");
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
        setMessage(body?.error ?? "Unable to save resume.");
        return;
      }

      if (body?.resume?.id) {
        serverAutosaveIdRef.current = body.resume.id;
        localDraftServerIdRef.current = body.resume.id;
        saveCurrentLocalDraft();
      }

      setMessage(targetId ? "Resume updated." : "Resume saved.");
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
      setMessage("Complete the required resume fields before saving.");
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
      setMessage(response.status === 404 || !body?.profile ? "Create your CV profile first." : "Unable to load your profile.");
      return;
    }

    const profileData = normalizeResumeData(body.profile.data as ResumeData);
    form.setValue("data", profileData, { shouldDirty: true, shouldValidate: true });
    setPreviewData(profileData);
    setMessage("Profile data applied to this resume. Review it before saving.");
  }

  async function updateProfileFromCurrentResume() {
    const compactData = compactOptionalResumeData(form.getValues("data") as ResumeData);
    form.setValue("data", compactData, { shouldDirty: true, shouldValidate: true });
    const valid = await form.trigger("data");
    if (!valid) {
      setMessage("Complete the required resume fields before updating your profile.");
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
    setMessage(response.ok ? "Profile updated from this resume." : body?.error ?? "Unable to update your profile.");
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
      setMessage("Complete the required resume fields before PDF export.");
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
        setMessage(typeof body?.error === "string" ? body.error : "Unable to generate the PDF. Please try again.");
        return;
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = buildResumePdfFilename(compactData);
      anchor.click();
      URL.revokeObjectURL(url);
      if (canSave) {
        setIsPdfThankYouOpen(true);
      } else {
        openAccountReminder();
      }
    } catch {
      setMessage("Unable to generate the PDF. Please check your connection and try again.");
    }
  }

  const currentStepIndex = stepIndex();
  const activeStep = builderSteps[currentStepIndex];
  const nextStep = builderSteps[currentStepIndex + 1];
  const progressPercentage = Math.round((currentStepIndex / (builderSteps.length - 1)) * 100);
  const showSamplePreview = !resumeId && saveMode === "resume" && !hasMeaningfulResumeData(data as ResumeData);
  const displayPreviewData = showSamplePreview ? johnDoeResumeData : previewData;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 pb-24 md:pb-20 xl:gap-8 xl:gap-8 xl:pb-0 xl:grid-cols-[minmax(480px,640px)_minmax(680px,1fr)] 2xl:grid-cols-[minmax(560px,720px)_minmax(760px,1fr)]">
      <ProfilePhotoCropDialog
        open={isPhotoCropOpen}
        source={photoCropSource}
        onOpenChange={setIsPhotoCropOpen}
        onCrop={saveCroppedPhoto}
      />
      <PdfThankYouDialog open={isPdfThankYouOpen} onOpenChange={setIsPdfThankYouOpen} />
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
                Create Account
              </Link>
            </Button>
            <Button asChild variant="outline" onClick={() => saveCurrentLocalDraft()}>
              <Link href="/login?callbackUrl=/dashboard">
                <LogIn className="h-4 w-4" />
                Login
              </Link>
            </Button>
            <Button type="button" variant="ghost" onClick={() => setIsAccountReminderOpen(false)}>
              Skip for Now
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      <form
        onSubmit={submitForm}
        className="space-y-4"
      >
        <div className="rounded-xl border bg-card p-3 shadow-sm sm:p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-sm font-semibold">
                {t("builder.step")} {currentStepIndex + 1} {t("builder.of")} {builderSteps.length}: {t(`step.${activeStep.id}` as TranslationKey)}
              </p>
              <p className="hidden text-xs text-muted-foreground sm:block">One small step at a time. Preview & download at the end.</p>
            </div>
            <span className="rounded-full bg-primary/10 px-3 py-1 text-sm font-semibold text-primary">
              {progressPercentage}%
            </span>
          </div>
          <div
            className="mb-4 h-2 overflow-hidden rounded-full bg-secondary"
            role="progressbar"
            aria-label="Resume builder progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progressPercentage}
          >
            <div
              className="h-full rounded-full bg-primary transition-[width] duration-500 ease-out"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
          <div className="-mx-4 flex snap-x gap-2 overflow-x-auto px-4 pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:grid sm:grid-cols-4 sm:overflow-visible sm:px-0">
            {builderSteps.map((step, index) => {
              const Icon = step.icon;
              const active = step.id === currentStep;
              const complete = index < currentStepIndex;

              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => goToStep(step.id)}
                  className={cn(
                    "flex min-h-12 w-auto shrink-0 snap-start items-center gap-2 rounded-full border px-3 text-left text-xs font-medium sm:w-full sm:rounded-lg transition-all duration-200 hover:-translate-y-0.5 hover:border-primary hover:shadow-sm",
                    active && "border-primary bg-primary text-primary-foreground shadow-sm",
                    complete && !active && "border-primary/30 bg-primary/5 text-primary",
                    !complete && !active && "bg-background text-muted-foreground"
                  )}
                  aria-current={active ? "step" : undefined}
                >
                  <span
                    className={cn(
                      "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border bg-background text-foreground",
                      active && "border-primary-foreground/40 bg-primary-foreground/15 text-primary-foreground",
                      complete && !active && "border-primary/30 bg-primary text-primary-foreground"
                    )}
                  >
                    {complete ? <Check className="h-3.5 w-3.5" /> : <Icon className="h-3.5 w-3.5" />}
                  </span>
                  <span>
                    <span className="block">{t(`step.${step.id}` as TranslationKey)}</span>
                    <span className={cn("hidden text-[10px] font-normal opacity-70 sm:block", active && "text-primary-foreground")}>
                      {step.optional ? "Optional" : `Step ${index + 1}`}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div key={currentStep} className="space-y-4 animate-in fade-in slide-in-from-right-2 duration-300">
        {currentStep === "start" ? (
          <>
        <Card>
          <CardHeader>
            <CardTitle>Do you have an existing CV?</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-md border bg-secondary/50 p-3">
              <p className="text-xs font-medium uppercase tracking-normal text-muted-foreground">Selected Template</p>
              <p className="mt-1 text-sm font-semibold">{selectedTemplate?.name ?? "Resume template"}</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => {
                  setStartingPoint("import");
                  setMessage("");
                }}
                className={cn(
                  "flex min-h-[150px] flex-col items-start justify-between rounded-lg border bg-background p-4 text-left transition-colors hover:border-primary",
                  startingPoint === "import" && "border-primary bg-primary/5"
                )}
                aria-pressed={startingPoint === "import"}
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-md border bg-secondary text-primary">
                  <FileUp className="h-5 w-5" />
                </span>
                <span>
                  <span className="block text-base font-semibold">Yes, import my CV</span>
                  <span className="mt-1 block text-sm leading-5 text-muted-foreground">
                    Upload PDF, LinkedIn PDF, DOCX or TXT — we fill the fields for you.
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
                  "flex min-h-[150px] flex-col items-start justify-between rounded-lg border bg-background p-4 text-left transition-colors hover:border-primary",
                  startingPoint === "profession" && "border-primary bg-primary/5"
                )}
                aria-pressed={startingPoint === "profession"}
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-md border bg-secondary text-primary">
                  <Briefcase className="h-5 w-5" />
                </span>
                <span>
                  <span className="block text-base font-semibold">No, create new CV</span>
                  <span className="mt-1 block text-sm leading-5 text-muted-foreground">
                    Choose your profession profile, or custom, then fill step by step.
                  </span>
                </span>
              </button>
            </div>
            <div className="rounded-md border bg-secondary/50 p-3">
              <p className="text-xs font-medium uppercase tracking-normal text-muted-foreground">Auto CV Title</p>
              <p className="mt-1 text-sm font-semibold">{generatedTitle}</p>
            </div>
          </CardContent>
        </Card>

        {startingPoint === "import" ? (
          <Card className="overflow-hidden border-primary/20">
            <CardHeader>
              <CardTitle className="flex flex-wrap items-center justify-between gap-3">
                <span className="flex items-center gap-2">
                  <FileUp className="h-5 w-5" />
                  Import Existing CV
                </span>
                <span className="rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                  Quick start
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
                          <p className="font-semibold">{option.title}</p>
                          <p className="mt-1 text-sm leading-5 text-muted-foreground">{option.description}</p>
                        </div>
                      </div>
                      <div className="mt-4 flex flex-wrap gap-2">
                        <Button asChild type="button" variant={option.id === "linkedin" ? "default" : "outline"} size="sm" disabled={Boolean(importSource)}>
                          <label>
                            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileUp className="h-4 w-4" />}
                            {loading ? "Importing..." : "Choose File"}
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
                          <Dialog open={isLinkedinHelpOpen} onOpenChange={setIsLinkedinHelpOpen}>
                            <DialogTrigger asChild>
                              <Button type="button" variant="ghost" size="sm">
                                <HelpCircle className="h-4 w-4" />
                                How to export
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogTitle>Export Your LinkedIn CV</DialogTitle>
                              <DialogDescription>
                                LinkedIn does not provide a reliable direct profile import, so upload the PDF generated from your account.
                              </DialogDescription>
                              <div className="grid gap-3 text-sm leading-6">
                                <div className="rounded-md border bg-secondary/40 p-3">
                                  <p className="font-semibold">Steps from LinkedIn</p>
                                  <ol className="mt-2 list-decimal space-y-1 pl-5 text-muted-foreground">
                                    <li>Open your LinkedIn profile while signed in.</li>
                                    <li>Select More near your profile headline.</li>
                                    <li>Choose Save to PDF.</li>
                                    <li>Upload that PDF here using Import LinkedIn CV.</li>
                                  </ol>
                                </div>
                                <p className="text-muted-foreground">
                                  After import, review names, dates, bullets, skills, and contact details because LinkedIn PDFs can vary by language and profile layout.
                                </p>
                              </div>
                            </DialogContent>
                          </Dialog>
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
                Select Profession or Custom
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-2">
                <div className="flex items-center gap-2">
                  <Label htmlFor="profession">Profession</Label>
                  <FieldHelp text="Choose a preset to quickly fill a suggested summary and skill set, or keep Manual for a custom CV." />
                </div>
                <div className="relative">
                  <Briefcase className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <select
                    id="profession"
                    className="h-10 w-full rounded-md border bg-background pl-9 pr-3 text-sm"
                    value={selectedProfessionId}
                    onChange={(event) => applyProfessionPreset(event.target.value)}
                  >
                    <option value="">Custom profile (fill myself)</option>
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
          </>
        ) : null}

        {(currentStep === "profile" || currentStep === "details" || currentStep === "summary") ? (
          <>
        {currentStep === "profile" ? (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">{t("builder.personalInfo")} <span className="text-xs font-normal text-primary">Basic CV essentials</span></CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-md border bg-secondary">
                {photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={photo} alt="CV profile" className="h-full w-full object-cover object-center" />
                ) : (
                  <ImagePlus className="h-5 w-5 text-muted-foreground" />
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <Button asChild type="button" variant="outline">
                  <label>
                    <ImagePlus className="h-4 w-4" />
                    Upload Photo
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
                    Crop Photo
                  </Button>
                ) : null}
                {photo ? (
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={removePhoto}
                  >
                    <X className="h-4 w-4" />
                    Remove
                  </Button>
                ) : null}
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label>Full Name *</Label>
                <Input
                  placeholder="Your full name"
                  aria-invalid={Boolean(getFieldMessage("data.personalInfo.fullName"))}
                  className={invalidFieldClass("data.personalInfo.fullName")}
                  {...form.register("data.personalInfo.fullName")}
                />
                <FieldError path="data.personalInfo.fullName" />
              </div>
              <div className="grid gap-2">
                <Label>Job Title / Profession</Label>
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
                <Label>Email *</Label>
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
                <Label>Mobile / WhatsApp</Label>
                <Input type="tel" placeholder="+971 5X XXX XXXX" {...form.register("data.personalInfo.phone")} />
              </div>
              <div className="grid gap-2">
                <Label>Current Location (City)</Label>
                <Input placeholder="e.g. Dubai" {...form.register("data.personalInfo.location")} />
              </div>
              <div className="grid gap-2">
                <Label>Country</Label>
                <select className="h-11 w-full rounded-md border bg-background px-3 text-sm" {...form.register("data.personalInfo.country")}>
                  <option value="">Select country</option>
                  {countryOptions.map((country) => (
                    <option key={country} value={country}>{country}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="space-y-3 rounded-lg border bg-secondary/30 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold">Social Links</p>
                  <p className="text-xs text-muted-foreground">Choose which links to show on your CV.</p>
                </div>
                <Button type="button" variant="outline" size="sm" onClick={() => socialLinkFields.append({ id: uid("social"), type: "LinkedIn", url: "" })}>
                  <ListPlus className="h-4 w-4" /> Add link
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
              {!socialLinkFields.fields.length ? <p className="text-sm text-muted-foreground">No links added. Tap Add link if you want LinkedIn, Facebook, website, etc.</p> : null}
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
              <Label>Nationality</Label>
              <select className="h-11 w-full rounded-md border bg-background px-3 text-sm" {...form.register("data.personalDetails.nationality")}>
                <option value="">Select nationality</option>
                {nationalityOptions.map((nationality) => (
                  <option key={nationality} value={nationality}>{nationality}</option>
                ))}
              </select>
            </div>
            <div className="grid gap-2">
              <Label>Date of Birth</Label>
              <Input
                type="date"
                value={dobToInputValue(form.watch("data.personalDetails.dateOfBirth"))}
                onChange={(event) => form.setValue("data.personalDetails.dateOfBirth", dobFromInputValue(event.target.value), { shouldDirty: true })}
              />
            </div>
            <div className="grid gap-2">
              <Label>Visa Status</Label>
              <Input placeholder="e.g. Employment visa" {...form.register("data.personalDetails.visaStatus")} />
            </div>
            <div className="grid gap-2">
              <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-md border bg-background px-3 text-sm font-medium">
                Add Driving License
                <input
                  type="checkbox"
                  className="h-5 w-5 accent-primary"
                  checked={showDrivingLicense}
                  onChange={(event) => {
                    setShowDrivingLicense(event.target.checked);
                    if (!event.target.checked) form.setValue("data.personalDetails.drivingLicense", "", { shouldDirty: true });
                  }}
                />
              </label>
              {showDrivingLicense ? <Input placeholder="e.g. UAE driving license" {...form.register("data.personalDetails.drivingLicense")} /> : null}
            </div>
            <div className="grid gap-2">
              <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-md border bg-background px-3 text-sm font-medium">
                Add Passport Number
                <input
                  type="checkbox"
                  className="h-5 w-5 accent-primary"
                  checked={showPassport}
                  onChange={(event) => {
                    setShowPassport(event.target.checked);
                    if (!event.target.checked) form.setValue("data.personalDetails.passportNo", "", { shouldDirty: true });
                  }}
                />
              </label>
              {showPassport ? <Input placeholder="Passport number" {...form.register("data.personalDetails.passportNo")} /> : null}
            </div>
          </CardContent>
        </Card>
        ) : null}

        {layout === "political" && currentStep === "details" ? (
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
                  Add Activity
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <p className="text-sm text-muted-foreground">
                Political CV details like family and home area, party or organisation, constituency, political and social
                activities, and your personal statement. Leave anything blank that you do not want to show.
              </p>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label>Father&apos;s Name</Label>
                  <Input placeholder="Father's name" {...form.register("data.politicalProfile.fathersName")} />
                </div>
                <div className="grid gap-2">
                  <Label>Mother&apos;s Name</Label>
                  <Input placeholder="Mother's name" {...form.register("data.politicalProfile.mothersName")} />
                </div>
                <div className="grid gap-2">
                  <Label>District</Label>
                  <Input placeholder="District" {...form.register("data.politicalProfile.district")} />
                </div>
                <div className="grid gap-2">
                  <Label>Upazila</Label>
                  <Input placeholder="Upazila" {...form.register("data.politicalProfile.upazila")} />
                </div>
                <div className="grid gap-2">
                  <Label>Union</Label>
                  <Input placeholder="Union" {...form.register("data.politicalProfile.union")} />
                </div>
                <div className="grid gap-2">
                  <Label>Post Office</Label>
                  <Input placeholder="Post office" {...form.register("data.politicalProfile.postOffice")} />
                </div>
                <div className="grid gap-2">
                  <Label>Village</Label>
                  <Input placeholder="Village" {...form.register("data.politicalProfile.village")} />
                </div>
                <div className="grid gap-2">
                  <Label>Present / UAE Address</Label>
                  <Input placeholder="Present address, e.g. Dubai, UAE" {...form.register("data.politicalProfile.presentAddress")} />
                </div>
                <div className="grid gap-2">
                  <Label>Party / Organisation</Label>
                  <Input placeholder="Party, alliance, or organisation" {...form.register("data.politicalProfile.partyOrOrganisation")} />
                </div>
                <div className="grid gap-2">
                  <Label>Constituency / Area</Label>
                  <Input placeholder="Constituency or community area" {...form.register("data.politicalProfile.constituency")} />
                </div>
                <div className="grid gap-2 sm:col-span-2">
                  <Label>Current Political Position</Label>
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
                        placeholder="Activity / role title"
                        aria-invalid={Boolean(getFieldMessage(`data.politicalProfile.activities.${index}.title` as FieldPath<ResumeFormInput>))}
                        className={invalidFieldClass(`data.politicalProfile.activities.${index}.title` as FieldPath<ResumeFormInput>)}
                        {...form.register(`data.politicalProfile.activities.${index}.title`)}
                      />
                      <Input placeholder="Organisation / movement" {...form.register(`data.politicalProfile.activities.${index}.organisation`)} />
                      <Input placeholder="Period, e.g. 2024 to Present" {...form.register(`data.politicalProfile.activities.${index}.period`)} />
                      <Button type="button" variant="ghost" size="sm" className="justify-self-start" onClick={() => politicalActivityFields.remove(index)}>
                        <X className="h-4 w-4" />
                        Remove activity
                      </Button>
                    </div>
                    <FieldError path={`data.politicalProfile.activities.${index}.title` as FieldPath<ResumeFormInput>} />
                    <Textarea
                      placeholder="What you did and the impact: expatriate rights, welfare, youth leadership, democratic reform..."
                      {...form.register(`data.politicalProfile.activities.${index}.description`)}
                    />
                  </div>
                ))}
                {!politicalActivityFields.fields.length ? (
                  <p className="text-sm text-muted-foreground">No political or social activities added yet. Use Add Activity above.</p>
                ) : null}
              </div>

              <div className="grid gap-2">
                <Label>Personal Statement</Label>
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
              {t("builder.summary")}
              <span className="text-xs font-normal text-primary">Basic CV essential</span>
              <FieldHelp text="Keep your summary short: two to four sentences focused on experience, strengths, and target role." />
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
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
                <Label htmlFor="skill-preset">Quick add skill set</Label>
                <FieldHelp text="Choose a preset, type comma-separated skills, or leave skills blank if they do not strengthen this CV." />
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
                <option value="">Choose a preset skill set</option>
                {skillPresetGroups.map((preset) => (
                  <option key={preset.id} value={preset.id}>{preset.title}</option>
                ))}
              </select>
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
                <p className="text-xs text-muted-foreground">Optional. Choose a preset, type your own skills, or leave blank.</p>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={!form.watch("data.skills").length}
                  onClick={() => form.setValue("data.skills", [], { shouldDirty: true })}
                >
                  Skip skills
                </Button>
              </div>
            </div>
            <div className="grid gap-2">
              <div className="flex items-center gap-2">
                <Label htmlFor="hobby-preset">Quick add hobbies</Label>
                <FieldHelp text="Add hobbies only when they support the role or make the CV feel more relevant." />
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
                <option value="">Choose a hobby</option>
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
                <p className="text-xs text-muted-foreground">Optional. Add hobbies only if they support your CV.</p>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={!(form.watch("data.hobbies") ?? []).length}
                  onClick={() => form.setValue("data.hobbies", [], { shouldDirty: true })}
                >
                  Skip hobbies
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
                Experience
                <OptionalBadge />
                <FieldHelp text="Add relevant jobs only. Use short achievement-focused bullets that start with action words." />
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
                Add
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {experienceFields.fields.map((field, index) => (
              <div key={field.id} className="space-y-3 rounded-md border p-3">
                <div className="flex justify-end">
                  <Button type="button" variant="ghost" size="sm" onClick={() => experienceFields.remove(index)}>
                    Remove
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
              <p className="text-sm text-muted-foreground">No experience added. This is optional, so you can continue with a basic or fresher CV.</p>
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
                Add
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {educationFields.fields.map((field, index) => (
              <div key={field.id} className="space-y-3 rounded-md border p-3">
                <div className="flex justify-end">
                  <Button type="button" variant="ghost" size="sm" onClick={() => educationFields.remove(index)}>
                    Remove
                  </Button>
                </div>
                <div className="grid gap-2">
                  <Input
                    placeholder="B.B.A. in Business Administration"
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
              </div>
            ))}
            {!educationFields.fields.length ? <p className="text-sm text-muted-foreground">No education added. This section is optional.</p> : null}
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
                Add
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {certificationFields.fields.map((field, index) => (
              <div key={field.id} className="space-y-3 rounded-md border p-3">
                <div className="flex justify-end">
                  <Button type="button" variant="ghost" size="sm" onClick={() => certificationFields.remove(index)}>
                    Remove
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
            {!certificationFields.fields.length ? <p className="text-sm text-muted-foreground">No certifications added.</p> : null}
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
                Add
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {projectFields.fields.map((field, index) => (
              <div key={field.id} className="space-y-3 rounded-md border p-3">
                <div className="flex justify-end">
                  <Button type="button" variant="ghost" size="sm" onClick={() => projectFields.remove(index)}>
                    Remove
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
            {!projectFields.fields.length ? <p className="text-sm text-muted-foreground">No projects added.</p> : null}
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
                  Skip languages
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => languageFields.append({ id: uid("lang"), name: "", proficiency: "" })}
                >
                  Add manually
                </Button>
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2">
              <div className="flex items-center gap-2">
                <Label htmlFor="quick-language">Quick add language</Label>
                <FieldHelp text="Use the dropdown to add common languages quickly, then adjust proficiency below." />
              </div>
              <select
                id="quick-language"
                className={quickSelectClass}
                defaultValue=""
                onChange={(event) => {
                  const language = event.target.value;
                  const exists = form.getValues("data.languages").some((item) => item.name.toLowerCase() === language.toLowerCase());
                  if (language && !exists) {
                    languageFields.append({ id: uid("lang"), name: language, proficiency: "Professional working" });
                  }
                  event.currentTarget.value = "";
                }}
              >
                <option value="">Choose a language to add</option>
                {languageOptions.map((language) => (
                  <option key={language} value={language}>{language}</option>
                ))}
              </select>
              <p className="text-xs text-muted-foreground">Optional. Added languages start at professional working level and can be changed below.</p>
            </div>
            {languageFields.fields.map((field, index) => (
              <div key={field.id} className="grid gap-3 rounded-md border p-3 sm:grid-cols-[1fr_1fr_auto]">
                <div className="grid gap-2">
                  <select
                    className={quickSelectClass}
                    value={languageOptions.includes(form.watch(`data.languages.${index}.name`)) ? form.watch(`data.languages.${index}.name`) : ""}
                    onChange={(event) => form.setValue(`data.languages.${index}.name`, event.target.value, { shouldDirty: true, shouldValidate: true })}
                  >
                    <option value="">Choose a language</option>
                    {languageOptions.map((language) => (
                      <option key={language} value={language}>{language}</option>
                    ))}
                  </select>
                  <Input
                    placeholder="Or type another language"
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
                    <option value="">Choose proficiency</option>
                    {languageProficiencyOptions.map((proficiency) => (
                      <option key={proficiency} value={proficiency}>{proficiency}</option>
                    ))}
                  </select>
                  <Input
                    placeholder="Or type another proficiency"
                    aria-invalid={Boolean(getFieldMessage(`data.languages.${index}.proficiency` as FieldPath<ResumeFormInput>))}
                    className={invalidFieldClass(`data.languages.${index}.proficiency` as FieldPath<ResumeFormInput>)}
                    {...form.register(`data.languages.${index}.proficiency`)}
                  />
                  <FieldError path={`data.languages.${index}.proficiency` as FieldPath<ResumeFormInput>} />
                  <p className="text-xs text-muted-foreground">Use a hiring-friendly level such as Fluent, Professional working, or Conversational.</p>
                </div>
                <Button type="button" variant="ghost" size="sm" onClick={() => languageFields.remove(index)}>
                  Remove
                </Button>
              </div>
            ))}
            {!languageFields.fields.length ? <p className="text-sm text-muted-foreground">No languages added.</p> : null}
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
                Add
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {referenceFields.fields.map((field, index) => (
              <div key={field.id} className="space-y-3 rounded-md border p-3">
                <div className="flex justify-end">
                  <Button type="button" variant="ghost" size="sm" onClick={() => referenceFields.remove(index)}>
                    Remove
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
            {!referenceFields.fields.length ? <p className="text-sm text-muted-foreground">No references added.</p> : null}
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
                Add Section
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
                        placeholder="Section title, e.g. Awards or Volunteer Work"
                        aria-invalid={Boolean(getFieldMessage(`data.customSections.${sectionIndex}.title` as FieldPath<ResumeFormInput>))}
                        className={invalidFieldClass(`data.customSections.${sectionIndex}.title` as FieldPath<ResumeFormInput>)}
                        {...form.register(`data.customSections.${sectionIndex}.title`)}
                      />
                      <FieldError path={`data.customSections.${sectionIndex}.title` as FieldPath<ResumeFormInput>} />
                    </div>
                    <Button type="button" variant="ghost" size="sm" onClick={() => customSectionFields.remove(sectionIndex)}>
                      Remove Section
                    </Button>
                  </div>

                  <div className="space-y-3">
                    {sectionFields.map((field, fieldIndex) => (
                      <div key={field.id} className="grid gap-3 rounded-md bg-secondary/40 p-3 sm:grid-cols-[0.8fr_1.2fr_auto]">
                        <div className="grid gap-2">
                          <Input
                            placeholder="Field label"
                            aria-invalid={Boolean(getFieldMessage(`data.customSections.${sectionIndex}.fields.${fieldIndex}.label` as FieldPath<ResumeFormInput>))}
                            className={invalidFieldClass(`data.customSections.${sectionIndex}.fields.${fieldIndex}.label` as FieldPath<ResumeFormInput>)}
                            {...form.register(`data.customSections.${sectionIndex}.fields.${fieldIndex}.label`)}
                          />
                          <FieldError path={`data.customSections.${sectionIndex}.fields.${fieldIndex}.label` as FieldPath<ResumeFormInput>} />
                        </div>
                        <div className="grid gap-2">
                          <div className="flex gap-2">
                            <Textarea
                              placeholder="Field value or description"
                              aria-invalid={Boolean(getFieldMessage(`data.customSections.${sectionIndex}.fields.${fieldIndex}.value` as FieldPath<ResumeFormInput>))}
                              className={invalidFieldClass(`data.customSections.${sectionIndex}.fields.${fieldIndex}.value` as FieldPath<ResumeFormInput>)}
                              {...form.register(`data.customSections.${sectionIndex}.fields.${fieldIndex}.value`)}
                            />
                            <AiSuggestButton id={`custom-${sectionIndex}-${fieldIndex}-value`} label="Custom field value" value={form.watch(`data.customSections.${sectionIndex}.fields.${fieldIndex}.value`)} section="other" onApply={(text) => form.setValue(`data.customSections.${sectionIndex}.fields.${fieldIndex}.value`, text, { shouldDirty: true, shouldValidate: true })} />
                          </div>
                          <FieldError path={`data.customSections.${sectionIndex}.fields.${fieldIndex}.value` as FieldPath<ResumeFormInput>} />
                        </div>
                        <Button type="button" variant="ghost" size="sm" onClick={() => removeCustomField(sectionIndex, fieldIndex)}>
                          Remove
                        </Button>
                      </div>
                    ))}
                  </div>

                  <Button type="button" variant="outline" size="sm" onClick={() => addCustomField(sectionIndex)}>
                    Add Field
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
                <FieldHelp text="Choose a clean template that fits your role and amount of experience. The preview updates immediately." />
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
                Signature <OptionalBadge />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3">
                <div className="flex items-center gap-2">
                  <Label>Signature</Label>
                  <OptionalBadge />
                  <FieldHelp text="Leave this blank for a standard CV without a signature, or add a typed or uploaded signature if expected in your market." />
                </div>
                <p className="text-xs text-muted-foreground">Optional. Leave blank for a standard CV without a signature.</p>
                <Input placeholder="Typed signature" {...form.register("data.customization.signatureText")} />
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="grid gap-2">
                    <Label htmlFor="signature-font">Signature Font</Label>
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
                          {option.title}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="grid gap-2">
                    <Label>Signature Size</Label>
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
                          {option.title}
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
                      Upload Signature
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
                      Remove
                    </Button>
                  ) : null}
                </div>
                {signatureImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={signatureImage} alt="Signature preview" className="h-14 max-w-[220px] rounded-md border object-contain p-2" />
                ) : null}
              </div>
            </CardContent>
          </Card>
        ) : null}

        {currentStep === "customize" && customizeChoice !== "yes" ? (
          <Card>
            <CardHeader>
              <CardTitle>Do you want to customize your template?</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setCustomizeChoice("yes")}
                className="flex min-h-[120px] flex-col items-start justify-between rounded-lg border bg-background p-4 text-left transition-colors hover:border-primary"
              >
                <Palette className="h-6 w-6 text-primary" />
                <span>
                  <span className="block text-base font-semibold">Yes, customize</span>
                  <span className="mt-1 block text-sm text-muted-foreground">Change colors and fonts step by step.</span>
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
                  <span className="block text-base font-semibold">No, go to download</span>
                  <span className="mt-1 block text-sm text-muted-foreground">Keep the template design and finish.</span>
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
                <Label>Accent Color</Label>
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
                      aria-label={`Use ${color}`}
                    />
                  ))}
                  <Input
                    type="color"
                    value={accentColor || "#0f766e"}
                    onChange={(event) => form.setValue("data.customization.accentColor", event.target.value, { shouldDirty: true, shouldValidate: true })}
                    className="h-10 w-16 p-1"
                    aria-label="Custom accent color"
                  />
                </div>
              </div>

              <div className="grid gap-3">
                <Label>Font Color</Label>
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
                      aria-label={`Use ${color} as font color`}
                    />
                  ))}
                  <Input
                    type="color"
                    value={textColor || "#111827"}
                    onChange={(event) => form.setValue("data.customization.textColor", event.target.value, { shouldDirty: true, shouldValidate: true })}
                    className="h-10 w-16 p-1"
                    aria-label="Custom font color"
                  />
                </div>
              </div>

              <div className="grid gap-3">
                <Label>Heading Color</Label>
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
                      aria-label={`Use ${color} as heading color`}
                    />
                  ))}
                  <Input
                    type="color"
                    value={headingColor || "#334155"}
                    onChange={(event) => form.setValue("data.customization.headingColor", event.target.value, { shouldDirty: true, shouldValidate: true })}
                    className="h-10 w-16 p-1"
                    aria-label="Custom heading color"
                  />
                </div>
              </div>

              <div className="grid gap-3">
                <Label>Font</Label>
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
                      <span className="mt-1 block text-xs text-muted-foreground">{option.description}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-3">
                <Label>Font Boldness</Label>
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
                        {option.title}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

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

        <div className="sticky bottom-[calc(68px+env(safe-area-inset-bottom))] z-20 flex items-center justify-between gap-2 rounded-2xl border bg-card/95 p-2 shadow-lg backdrop-blur md:bottom-3 sm:gap-3 sm:p-3">
          <div className="hidden min-w-0 sm:block">
            <p className="text-sm font-semibold">{t(`step.${activeStep.id}` as TranslationKey)}</p>
            <p className="text-xs text-muted-foreground">{progressPercentage}% of your resume setup complete</p>
          </div>
          <div className="flex w-full gap-2 sm:w-auto">
            <Button
              type="button"
              variant="outline"
              onClick={goPrevious}
              disabled={currentStepIndex === 0}
              className="min-w-[104px] flex-1 sm:flex-none"
            >
              <ChevronLeft className="h-4 w-4" />
              {t("builder.back")}
            </Button>
            {activeStep.optional ? (
              <Button type="button" variant="outline" onClick={skipCurrentStep} className="min-w-[104px] flex-1 sm:flex-none">
                {t("builder.skip")}
              </Button>
            ) : null}
            {currentStep !== "review" ? (
              <Button type="button" onClick={goNext} className="min-w-[132px] flex-1 sm:flex-none">
                {t("builder.next")}
                <ChevronRight className="h-4 w-4" />
              </Button>
            ) : null}
          </div>
        </div>

        {message ? <p className="rounded-md bg-secondary p-3 text-sm">{message}</p> : null}
        {aiFieldError ? (
          <p className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
            {aiFieldError} If AI is offline, continue with manual input.
          </p>
        ) : null}

        <div className={cn("flex flex-wrap gap-2", currentStep !== "review" && "hidden xl:flex")}>
          {canSave && saveMode === "resume" ? (
            <Button type="button" variant="outline" onClick={applyProfile}>
              Apply Profile
            </Button>
          ) : null}
          {canSave && saveMode === "resume" ? (
            <Button type="button" variant="outline" onClick={updateProfileFromCurrentResume}>
              Update Profile
            </Button>
          ) : null}
          <Button type="button" variant="outline" onClick={downloadPdf}>
            <Download className="h-4 w-4" />
            {t("builder.download")}
          </Button>
          {canSave ? (
            <Button type="submit" disabled={isPending}>
              <Save className="h-4 w-4" />
              {saveMode === "profile" ? "Save Profile" : resumeId ? t("builder.update") : t("builder.save")}
            </Button>
          ) : currentStep === "review" && saveMode === "resume" ? (
            <Button type="button" onClick={openAccountReminder}>
              <Save className="h-4 w-4" />
              {t("builder.saveOnline")}
            </Button>
          ) : null}
        </div>
      </form>

      <div id="resume-preview" className={cn("scroll-mt-32 xl:sticky xl:top-20 xl:block xl:self-start", currentStep !== "review" && "hidden", currentStep === "review" && "order-first xl:order-none")}>
        <ResumePreview data={displayPreviewData} layout={layout} />
      </div>

      {currentStep === "review" ? (
      <div className="fixed inset-x-3 bottom-[calc(72px+env(safe-area-inset-bottom))] z-40 flex gap-2 md:bottom-3 rounded-full border bg-background/95 p-2 shadow-xl backdrop-blur xl:hidden">
        <Button asChild variant="outline" className="flex-1 rounded-full">
          <a href="#resume-preview">{t("builder.preview")}</a>
        </Button>
        <Button type="button" onClick={downloadPdf} className="flex-1 rounded-full">
          <Download className="h-4 w-4" />
          {t("builder.download")}
        </Button>
      </div>
      ) : null}
    </div>
  );
}
