"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, useTransition } from "react";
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
  ImagePlus,
  LayoutTemplate,
  Palette,
  PencilLine,
  Save,
  Sparkles,
  Type,
  X
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useFieldArray, useForm, useWatch, type FieldPath } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { AiAssistantModal } from "@/components/ai-assistant-modal";
import { ResumePreview } from "@/components/resume-preview";
import { resumeCreateSchema, ResumeFormInput } from "@/schemas/resume";
import { emptyResumeData, ResumeData, ResumeLayout, TemplateSummary } from "@/types/resume";
import { cn } from "@/lib/utils";
import { getLayoutForTemplate } from "@/lib/template-layout";
import { getActiveDraft, upsertLocalDraft } from "@/lib/resume-drafts";
import { buildResumePdfFilename, buildResumeTitle } from "@/lib/resume-title";
import professionPresets from "@/lib/profession-presets.json";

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
      fontWeight: "regular"
    },
    summary: "",
    experience: [
      {
        id: "exp-1",
        company: "",
        role: "",
        startDate: "",
        endDate: "",
        current: false,
        bullets: [""]
      }
    ],
    education: [
      {
        id: "edu-1",
        school: "",
        degree: ""
      }
    ]
  }
};

const ainulSample: ResumeFormInput = {
  title: "Ainul Islam CV",
  templateId: undefined,
  layout: "executive",
  data: {
    ...emptyResumeData,
    personalInfo: {
      fullName: "Ainul Islam",
      headline: "Document Controller",
      email: "aimctgbd@gmail.com",
      phone: "+971 52 284 9291",
      location: "Sharjah, U.A.E",
      website: "https://ainulislam.info",
      linkedin: "https://linkedin.com/in/aimzworld007"
    },
    customization: {
      accentColor: "#0f766e",
      textColor: "#111827",
      headingColor: "#334155",
      fontFamily: "sans",
      fontWeight: "regular",
      signatureText: "Ainul Islam"
    },
    personalDetails: {
      nationality: "Bangladeshi",
      visaStatus: "UAE Employment Visa"
    },
    summary:
      "Document Controller and administrative professional with 4 years of experience in the UAE, specializing in ICP, MOHRE, and DED government applications. Skilled in document control, compliance, visa processing, and customer service.",
    experience: [
      {
        id: "exp-pro",
        role: "PRO & Document Controller",
        company: "Habat Al Rimal Typing",
        location: "Sharjah",
        startDate: "May 2025",
        endDate: "Present",
        current: true,
        bullets: [
          "Managed UAE government applications including ICP, MOHRE, DED, Tas-heel, and Emirates ID.",
          "Handled documentation workflows, visa processing, and direct customer service.",
          "Provided support in IATA-approved flight ticket booking systems."
        ]
      },
      {
        id: "exp-admin",
        role: "Administration Manager",
        company: "Al Rashidya Gas Trading",
        location: "Dubai",
        startDate: "Jun 2023",
        endDate: "May 2025",
        bullets: [
          "Managed government relations and documentation for company licensing and permits.",
          "Liaised with UAE government departments including MOHRE, DED, Immigration, and Labor.",
          "Handled company compliance matters and ensured regulatory adherence."
        ]
      },
      {
        id: "exp-filing",
        role: "Filing Clerk",
        company: "Al Mutawakkil Typing Services",
        location: "Abu Dhabi",
        startDate: "Jul 2021",
        endDate: "Feb 2023",
        bullets: [
          "Organized and maintained physical and electronic filing systems.",
          "Managed document retrieval and distribution for internal departments.",
          "Processed legal documents and government forms with accuracy."
        ]
      }
    ],
    education: [
      {
        id: "edu-msc",
        degree: "M.Sc. Geography & Environment",
        school: "National University of Bangladesh",
        endDate: "CGPA: 2.97/4.00"
      },
      {
        id: "edu-bsc",
        degree: "B.Sc. Geography & Environment",
        school: "National University of Bangladesh",
        endDate: "CGPA: 3.02/4.00 - 1st Class"
      }
    ],
    skills: [
      "Document Control",
      "Public Relations",
      "UAE Government Portals",
      "Customer Service",
      "Compliance",
      "Visa Processing",
      "MS Office",
      "Excel",
      "WordPress",
      "HTML/CSS/PHP/MySQL",
      "Basic Python"
    ],
    certifications: [
      {
        id: "cert-office",
        name: "MS Office & Excel Training",
        issuer: "Muktopaath"
      },
      {
        id: "cert-php",
        name: "Certificate of Completion: PHP Course",
        issuer: "Sololearn",
        issuedAt: "Feb 2016"
      },
      {
        id: "cert-html",
        name: "Certificate of Completion: HTML Course",
        issuer: "Sololearn",
        issuedAt: "Feb 2016"
      }
    ],
    projects: [],
    languages: [
      { id: "lang-en", name: "English", proficiency: "Professional" },
      { id: "lang-bn", name: "Bangla", proficiency: "Native" },
      { id: "lang-hi", name: "Hindi", proficiency: "Conversational" }
    ],
    references: []
  }
};

const builderModes = [
  {
    id: "ai",
    title: "AI Resume Builder",
    description: "Generate a complete first draft from career notes.",
    icon: Sparkles
  },
  {
    id: "manual",
    title: "Manual Input",
    description: "Type your own details and build the CV section by section.",
    icon: PencilLine
  }
] as const;

const resumeLayouts: Array<{
  id: ResumeLayout;
  title: string;
  description: string;
}> = [
  {
    id: "modern",
    title: "Modern",
    description: "Clean layout with strong headings."
  },
  {
    id: "classic",
    title: "Classic",
    description: "Traditional CV style for formal roles."
  },
  {
    id: "compact",
    title: "Compact",
    description: "Dense layout for more experience."
  },
  {
    id: "corporate",
    title: "Corporate",
    description: "Dark sidebar with structured sections."
  },
  {
    id: "executive",
    title: "Executive",
    description: "Polished profile CV with dense professional sections."
  },
  {
    id: "docx-minimalist",
    title: "Minimalist A4",
    description: "One-page DOCX-inspired minimalist resume."
  },
  {
    id: "docx-executive",
    title: "Executive A4",
    description: "One-page leadership resume with strong hierarchy."
  },
  {
    id: "docx-professional",
    title: "Professional CV",
    description: "One-page professional CV with clear sections."
  },
  {
    id: "docx-elon",
    title: "Elon Style",
    description: "One-page bold achievement-focused layout."
  },
  {
    id: "docx-fresher",
    title: "Fresher A4",
    description: "One-page layout for new graduates."
  },
  {
    id: "docx-modern",
    title: "Modern A4",
    description: "One-page modern layout with color accents."
  },
  {
    id: "docx-pro",
    title: "Pro A4",
    description: "One-page software/professional layout."
  }
];

const builderSteps = [
  { id: "start", title: "Profession", icon: Briefcase, optional: false },
  { id: "profile", title: "Details", icon: PencilLine, optional: false },
  { id: "experience", title: "Experience", icon: FileText, optional: true },
  { id: "education", title: "Education", icon: FileText, optional: true },
  { id: "template", title: "Template", icon: LayoutTemplate, optional: false },
  { id: "customize", title: "Customize", icon: Palette, optional: true },
  { id: "review", title: "Review", icon: BarChart3, optional: false }
] as const;

type BuilderStepId = (typeof builderSteps)[number]["id"];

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

const fontWeightOptions = [
  { id: "regular", title: "Regular" },
  { id: "medium", title: "Medium" },
  { id: "bold", title: "Bold" }
] as const;

const requiredStepFields: Record<BuilderStepId, Array<FieldPath<ResumeFormInput>>> = {
  start: [],
  profile: ["data.personalInfo.fullName", "data.personalInfo.email", "data.summary"],
  experience: ["data.experience"],
  education: ["data.education"],
  template: [],
  customize: [],
  review: []
};

export function ResumeBuilder({
  templates,
  canSave,
  initialValues = starter,
  initialTemplateId,
  resumeId,
  runtimeConfig = defaultBuilderConfig
}: {
  templates: TemplateSummary[];
  canSave: boolean;
  initialValues?: ResumeFormInput;
  initialTemplateId?: string;
  resumeId?: string;
  runtimeConfig?: BuilderRuntimeConfig;
}) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [mode, setMode] = useState<"ai" | "manual">(resumeId ? "manual" : "ai");
  const [currentStep, setCurrentStep] = useState<BuilderStepId>("start");
  const [selectedProfessionId, setSelectedProfessionId] = useState("");
  const [layout, setLayout] = useState<ResumeLayout>(() => {
    const template = templates.find((item) => item.id === (initialTemplateId ?? initialValues.templateId));
    return initialValues.layout ?? getLayoutForTemplate(template?.slug);
  });
  const localDraftIdRef = useRef<string | null>(null);
  const localDraftServerIdRef = useRef<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const defaultValues = {
    ...initialValues,
    templateId: initialTemplateId ?? initialValues.templateId,
    layout: initialValues.layout ?? layout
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
  const generatedTitle = buildResumeTitle(data as ResumeData);

  useEffect(() => {
    if (resumeId || !runtimeConfig.features.guestDrafts) return;

    const draft = getActiveDraft();
    if (!draft) return;

    localDraftIdRef.current = draft.localId;
    localDraftServerIdRef.current = draft.serverId ?? null;
    form.reset({
      title: draft.title,
      templateId: draft.templateId,
      layout: draft.layout,
      data: draft.data
    });
    setLayout(draft.layout);
    setPreviewData(draft.data);
    setMode("manual");
    setMessage(draft.serverId ? "Synced draft restored." : "Local draft restored.");
  }, [form, resumeId, runtimeConfig.features.guestDrafts]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setPreviewData(data as ResumeData);
      form.setValue("title", buildResumeTitle(data as ResumeData), { shouldDirty: true });
    }, runtimeConfig.limits.autosaveDebounceMs);

    return () => window.clearTimeout(timeout);
  }, [data, runtimeConfig.limits.autosaveDebounceMs]);

  useEffect(() => {
    if (resumeId || !runtimeConfig.features.guestDrafts) return;

    const timeout = window.setTimeout(() => {
      const values = form.getValues();
      const saved = upsertLocalDraft(
        {
          localId: localDraftIdRef.current ?? undefined,
          title: buildResumeTitle(values.data as ResumeData),
          templateId: values.templateId,
          layout,
          data: values.data as ResumeData,
          serverId: localDraftServerIdRef.current,
          lastSyncedAt: null
        },
        runtimeConfig.limits.guestDrafts
      );

      if (saved) {
        localDraftIdRef.current = saved.localId;
      }
    }, runtimeConfig.limits.autosaveDebounceMs);

    return () => window.clearTimeout(timeout);
  }, [data, form, layout, resumeId, runtimeConfig.features.guestDrafts, runtimeConfig.limits.autosaveDebounceMs, runtimeConfig.limits.guestDrafts, templateId, title]);

  function applyAiData(aiData: ResumeData) {
    form.setValue("data", aiData, { shouldValidate: true, shouldDirty: true });
    form.setValue("title", buildResumeTitle(aiData));
    setMessage("AI draft generated. Review it, pick a layout, then download or save.");
  }

  function uid(prefix: string) {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  }

  function applyProfessionPreset(professionId: string) {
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
    setCurrentStep(nextStep);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function goNext() {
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
      form.setValue("data.projects", [], { shouldDirty: true, shouldValidate: true });
      form.setValue("data.languages", [], { shouldDirty: true, shouldValidate: true });
      form.setValue("data.references", [], { shouldDirty: true, shouldValidate: true });
    }
    if (currentStep === "customize") {
      form.setValue(
        "data.customization",
        {
          accentColor: "#0f766e",
          textColor: "#111827",
          headingColor: "#334155",
          fontFamily: "sans",
          fontWeight: "regular"
        },
        { shouldDirty: true }
      );
    }
    goNext();
  }

  function loadSampleProfile() {
    form.reset(ainulSample);
    setLayout("executive");
    setMode("manual");
    setMessage("Sample CV loaded. Edit any field, then download or save.");
  }

  function changeLayout(nextLayout: ResumeLayout) {
    setLayout(nextLayout);
    form.setValue("layout", nextLayout, { shouldDirty: true, shouldValidate: true });
  }

  function uploadPhoto(file?: File) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setMessage("Please upload an image file.");
      return;
    }
    if (file.size > 1_200_000) {
      setMessage("Photo must be under 1.2 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      form.setValue("data.personalInfo.photo", String(reader.result), {
        shouldDirty: true,
        shouldValidate: true
      });
      setMessage("Photo added to your CV.");
    };
    reader.readAsDataURL(file);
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
    startTransition(async () => {
      const autoTitle = buildResumeTitle(values.data as ResumeData);
      const response = await fetch(resumeId ? `/api/resumes/${resumeId}` : "/api/resumes", {
        method: resumeId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, title: autoTitle, layout })
      });
      const body = await response.json();
      if (!response.ok) {
        setMessage(body.error ?? "Unable to save resume.");
        return;
      }

      setMessage(resumeId ? "Resume updated." : "Resume saved.");
      if (!resumeId && body.resume?.id) {
        router.push(`/builder/${body.resume.id}`);
      } else {
        router.refresh();
      }
    });
  }

  function selectTemplate(templateId: string) {
    form.setValue("templateId", templateId || null, { shouldDirty: true });
    const template = templates.find((item) => item.id === templateId);
    changeLayout(getLayoutForTemplate(template?.slug));
  }

  async function downloadPdf() {
    const valid = await form.trigger("data");
    if (!valid) {
      setMessage("Complete the required resume fields before PDF export.");
      goToStep(firstInvalidStep());
      return;
    }

    const response = await fetch("/api/resumes/pdf", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ data: form.getValues("data"), layout })
    });
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = buildResumePdfFilename(form.getValues("data") as ResumeData);
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(360px,520px)_1fr]">
      <form onSubmit={form.handleSubmit(save)} className="space-y-4">
        <div className="rounded-lg border bg-card p-3">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
            {builderSteps.map((step, index) => {
              const Icon = step.icon;
              const active = step.id === currentStep;
              const complete = index < stepIndex();

              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => goToStep(step.id)}
                  className={cn(
                    "flex min-h-12 items-center justify-center gap-2 rounded-md border px-2 text-xs font-medium transition-colors",
                    active && "border-primary bg-primary text-primary-foreground",
                    complete && !active && "border-primary/30 bg-secondary"
                  )}
                  aria-current={active ? "step" : undefined}
                >
                  {complete ? <Check className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
                  <span>{step.title}</span>
                </button>
              );
            })}
          </div>
        </div>

        {currentStep === "start" ? (
          <>
        <div className="grid gap-3 sm:grid-cols-2">
          {builderModes.map((item) => {
            const Icon = item.icon;
            const active = mode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setMode(item.id)}
                className={cn(
                  "rounded-lg border bg-card p-4 text-left transition-colors hover:border-primary",
                  active && "border-primary ring-2 ring-primary/20"
                )}
                aria-pressed={active}
              >
                <span className="flex items-center gap-3">
                  <span className={cn("rounded-md border p-2", active && "border-primary bg-primary text-primary-foreground")}>
                    <Icon className="h-4 w-4" />
                  </span>
                  <span>
                    <span className="block font-semibold">{item.title}</span>
                    <span className="mt-1 block text-sm text-muted-foreground">{item.description}</span>
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {mode === "ai" ? (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5" />
                AI Resume Builder
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-muted-foreground">
                Start with AI, then edit any field manually before exporting the CV.
              </p>
              <AiAssistantModal onGenerated={applyAiData} triggerLabel="Generate with AI" />
            </CardContent>
          </Card>
        ) : null}

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="h-5 w-5" />
              Profession Profile
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="profession">Profession</Label>
              <div className="relative">
                <Briefcase className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <select
                  id="profession"
                  className="h-10 w-full rounded-md border bg-background pl-9 pr-3 text-sm"
                  value={selectedProfessionId}
                  onChange={(event) => applyProfessionPreset(event.target.value)}
                >
                  <option value="">Manual / custom profile</option>
                  {professionOptions.map((profession) => (
                    <option key={profession.id} value={profession.id}>
                      {profession.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="rounded-md border bg-secondary/50 p-3">
              <p className="text-xs font-medium uppercase tracking-normal text-muted-foreground">Auto CV Title</p>
              <p className="mt-1 text-sm font-semibold">{generatedTitle}</p>
            </div>
            <Button type="button" variant="outline" onClick={loadSampleProfile}>
              <Sparkles className="h-4 w-4" />
              Load Sample CV
            </Button>
          </CardContent>
        </Card>
          </>
        ) : null}

        {currentStep === "profile" ? (
          <>
        <Card>
          <CardHeader>
            <CardTitle>Personal Information</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-md border bg-secondary">
                {photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={photo} alt="CV profile" className="h-full w-full object-cover" />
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
                      accept="image/png,image/jpeg,image/webp"
                      className="sr-only"
                      onChange={(event) => uploadPhoto(event.target.files?.[0])}
                    />
                  </label>
                </Button>
                {photo ? (
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => form.setValue("data.personalInfo.photo", "", { shouldDirty: true })}
                  >
                    <X className="h-4 w-4" />
                    Remove
                  </Button>
                ) : null}
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Input
                  placeholder="Full name"
                  aria-invalid={Boolean(getFieldMessage("data.personalInfo.fullName"))}
                  className={invalidFieldClass("data.personalInfo.fullName")}
                  {...form.register("data.personalInfo.fullName")}
                />
                <FieldError path="data.personalInfo.fullName" />
              </div>
              <Input placeholder="Headline" {...form.register("data.personalInfo.headline")} />
              <div className="grid gap-2">
                <Input
                  placeholder="Email"
                  aria-invalid={Boolean(getFieldMessage("data.personalInfo.email"))}
                  className={invalidFieldClass("data.personalInfo.email")}
                  {...form.register("data.personalInfo.email")}
                />
                <FieldError path="data.personalInfo.email" />
              </div>
              <Input placeholder="Phone" {...form.register("data.personalInfo.phone")} />
              <Input placeholder="Location" {...form.register("data.personalInfo.location")} />
              <Input placeholder="Website URL" {...form.register("data.personalInfo.website")} />
              <Input placeholder="LinkedIn URL" {...form.register("data.personalInfo.linkedin")} />
              <Input placeholder="GitHub URL" {...form.register("data.personalInfo.github")} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Additional Personal Details</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <Input placeholder="Nationality" {...form.register("data.personalDetails.nationality")} />
            <Input placeholder="Date of birth" {...form.register("data.personalDetails.dateOfBirth")} />
            <Input placeholder="Visa status" {...form.register("data.personalDetails.visaStatus")} />
            <Input placeholder="Driving license" {...form.register("data.personalDetails.drivingLicense")} />
            <Input placeholder="Passport number" {...form.register("data.personalDetails.passportNo")} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Profile</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2">
              <Textarea
                placeholder="Professional summary"
                aria-invalid={Boolean(getFieldMessage("data.summary"))}
                className={invalidFieldClass("data.summary")}
                {...form.register("data.summary")}
              />
              <FieldError path="data.summary" />
            </div>
            <Input
              placeholder="Skills, comma separated"
              value={form.watch("data.skills").join(", ")}
              onChange={(event) => form.setValue("data.skills", event.target.value.split(",").map((skill) => skill.trim()).filter(Boolean))}
            />
          </CardContent>
        </Card>
          </>
        ) : null}

        {currentStep === "experience" ? (
          <>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between gap-3">
              Experience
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
                  {experienceFields.fields.length > 1 ? (
                    <Button type="button" variant="ghost" size="sm" onClick={() => experienceFields.remove(index)}>
                      Remove
                    </Button>
                  ) : null}
                </div>
                <div className="grid gap-2">
                  <Input
                    placeholder="Role"
                    aria-invalid={Boolean(getFieldMessage(`data.experience.${index}.role` as FieldPath<ResumeFormInput>))}
                    className={invalidFieldClass(`data.experience.${index}.role` as FieldPath<ResumeFormInput>)}
                    {...form.register(`data.experience.${index}.role`)}
                  />
                  <FieldError path={`data.experience.${index}.role` as FieldPath<ResumeFormInput>} />
                </div>
                <div className="grid gap-2">
                  <Input
                    placeholder="Company"
                    aria-invalid={Boolean(getFieldMessage(`data.experience.${index}.company` as FieldPath<ResumeFormInput>))}
                    className={invalidFieldClass(`data.experience.${index}.company` as FieldPath<ResumeFormInput>)}
                    {...form.register(`data.experience.${index}.company`)}
                  />
                  <FieldError path={`data.experience.${index}.company` as FieldPath<ResumeFormInput>} />
                </div>
                <Input placeholder="Location" {...form.register(`data.experience.${index}.location`)} />
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="grid gap-2">
                    <Input
                      placeholder="Start date"
                      aria-invalid={Boolean(getFieldMessage(`data.experience.${index}.startDate` as FieldPath<ResumeFormInput>))}
                      className={invalidFieldClass(`data.experience.${index}.startDate` as FieldPath<ResumeFormInput>)}
                      {...form.register(`data.experience.${index}.startDate`)}
                    />
                    <FieldError path={`data.experience.${index}.startDate` as FieldPath<ResumeFormInput>} />
                  </div>
                  <Input placeholder="End date" {...form.register(`data.experience.${index}.endDate`)} />
                </div>
                <div className="grid gap-2">
                  <Textarea
                    placeholder="Bullets, one per line"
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
                  <FieldError path={`data.experience.${index}.bullets` as FieldPath<ResumeFormInput>} />
                  <FieldError path={`data.experience.${index}.bullets.0` as FieldPath<ResumeFormInput>} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
          </>
        ) : null}

        {currentStep === "education" ? (
          <>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between gap-3">
              Education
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
                  {educationFields.fields.length > 1 ? (
                    <Button type="button" variant="ghost" size="sm" onClick={() => educationFields.remove(index)}>
                      Remove
                    </Button>
                  ) : null}
                </div>
                <div className="grid gap-2">
                  <Input
                    placeholder="Degree"
                    aria-invalid={Boolean(getFieldMessage(`data.education.${index}.degree` as FieldPath<ResumeFormInput>))}
                    className={invalidFieldClass(`data.education.${index}.degree` as FieldPath<ResumeFormInput>)}
                    {...form.register(`data.education.${index}.degree`)}
                  />
                  <FieldError path={`data.education.${index}.degree` as FieldPath<ResumeFormInput>} />
                </div>
                <div className="grid gap-2">
                  <Input
                    placeholder="School"
                    aria-invalid={Boolean(getFieldMessage(`data.education.${index}.school` as FieldPath<ResumeFormInput>))}
                    className={invalidFieldClass(`data.education.${index}.school` as FieldPath<ResumeFormInput>)}
                    {...form.register(`data.education.${index}.school`)}
                  />
                  <FieldError path={`data.education.${index}.school` as FieldPath<ResumeFormInput>} />
                </div>
                <Input placeholder="Location" {...form.register(`data.education.${index}.location`)} />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input placeholder="Start date" {...form.register(`data.education.${index}.startDate`)} />
                  <Input placeholder="End date / result" {...form.register(`data.education.${index}.endDate`)} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between gap-3">
              Certifications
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
                    placeholder="Certificate name"
                    aria-invalid={Boolean(getFieldMessage(`data.certifications.${index}.name` as FieldPath<ResumeFormInput>))}
                    className={invalidFieldClass(`data.certifications.${index}.name` as FieldPath<ResumeFormInput>)}
                    {...form.register(`data.certifications.${index}.name`)}
                  />
                  <FieldError path={`data.certifications.${index}.name` as FieldPath<ResumeFormInput>} />
                </div>
                <div className="grid gap-2">
                  <Input
                    placeholder="Issuer"
                    aria-invalid={Boolean(getFieldMessage(`data.certifications.${index}.issuer` as FieldPath<ResumeFormInput>))}
                    className={invalidFieldClass(`data.certifications.${index}.issuer` as FieldPath<ResumeFormInput>)}
                    {...form.register(`data.certifications.${index}.issuer`)}
                  />
                  <FieldError path={`data.certifications.${index}.issuer` as FieldPath<ResumeFormInput>} />
                </div>
                <Input placeholder="Issued date / credential ID" {...form.register(`data.certifications.${index}.issuedAt`)} />
              </div>
            ))}
            {!certificationFields.fields.length ? <p className="text-sm text-muted-foreground">No certifications added.</p> : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between gap-3">
              Projects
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
                    placeholder="Project name"
                    aria-invalid={Boolean(getFieldMessage(`data.projects.${index}.name` as FieldPath<ResumeFormInput>))}
                    className={invalidFieldClass(`data.projects.${index}.name` as FieldPath<ResumeFormInput>)}
                    {...form.register(`data.projects.${index}.name`)}
                  />
                  <FieldError path={`data.projects.${index}.name` as FieldPath<ResumeFormInput>} />
                </div>
                <Input placeholder="Project URL" {...form.register(`data.projects.${index}.url`)} />
                <div className="grid gap-2">
                  <Textarea
                    placeholder="Project description"
                    aria-invalid={Boolean(getFieldMessage(`data.projects.${index}.description` as FieldPath<ResumeFormInput>))}
                    className={invalidFieldClass(`data.projects.${index}.description` as FieldPath<ResumeFormInput>)}
                    {...form.register(`data.projects.${index}.description`)}
                  />
                  <FieldError path={`data.projects.${index}.description` as FieldPath<ResumeFormInput>} />
                </div>
                <Textarea
                  placeholder="Highlights, one per line"
                  value={form.watch(`data.projects.${index}.highlights`).join("\n")}
                  onChange={(event) =>
                    form.setValue(
                      `data.projects.${index}.highlights`,
                      event.target.value.split("\n").map((item) => item.trim()).filter(Boolean)
                    )
                  }
                />
              </div>
            ))}
            {!projectFields.fields.length ? <p className="text-sm text-muted-foreground">No projects added.</p> : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between gap-3">
              Languages
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => languageFields.append({ id: uid("lang"), name: "", proficiency: "" })}
              >
                Add
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {languageFields.fields.map((field, index) => (
              <div key={field.id} className="grid gap-3 rounded-md border p-3 sm:grid-cols-[1fr_1fr_auto]">
                <div className="grid gap-2">
                  <Input
                    placeholder="Language"
                    aria-invalid={Boolean(getFieldMessage(`data.languages.${index}.name` as FieldPath<ResumeFormInput>))}
                    className={invalidFieldClass(`data.languages.${index}.name` as FieldPath<ResumeFormInput>)}
                    {...form.register(`data.languages.${index}.name`)}
                  />
                  <FieldError path={`data.languages.${index}.name` as FieldPath<ResumeFormInput>} />
                </div>
                <div className="grid gap-2">
                  <Input
                    placeholder="Proficiency"
                    aria-invalid={Boolean(getFieldMessage(`data.languages.${index}.proficiency` as FieldPath<ResumeFormInput>))}
                    className={invalidFieldClass(`data.languages.${index}.proficiency` as FieldPath<ResumeFormInput>)}
                    {...form.register(`data.languages.${index}.proficiency`)}
                  />
                  <FieldError path={`data.languages.${index}.proficiency` as FieldPath<ResumeFormInput>} />
                </div>
                <Button type="button" variant="ghost" size="sm" onClick={() => languageFields.remove(index)}>
                  Remove
                </Button>
              </div>
            ))}
            {!languageFields.fields.length ? <p className="text-sm text-muted-foreground">No languages added.</p> : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between gap-3">
              References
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
                    placeholder="Reference name"
                    aria-invalid={Boolean(getFieldMessage(`data.references.${index}.name` as FieldPath<ResumeFormInput>))}
                    className={invalidFieldClass(`data.references.${index}.name` as FieldPath<ResumeFormInput>)}
                    {...form.register(`data.references.${index}.name`)}
                  />
                  <FieldError path={`data.references.${index}.name` as FieldPath<ResumeFormInput>} />
                </div>
                <div className="grid gap-2">
                  <Input
                    placeholder="Relation / company"
                    aria-invalid={Boolean(getFieldMessage(`data.references.${index}.relation` as FieldPath<ResumeFormInput>))}
                    className={invalidFieldClass(`data.references.${index}.relation` as FieldPath<ResumeFormInput>)}
                    {...form.register(`data.references.${index}.relation`)}
                  />
                  <FieldError path={`data.references.${index}.relation` as FieldPath<ResumeFormInput>} />
                </div>
                <div className="grid gap-2">
                  <Input
                    placeholder="Contact"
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
          </>
        ) : null}

        {currentStep === "template" ? (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <LayoutTemplate className="h-5 w-5" />
                Template View
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid gap-3">
                <Label>CV Layout</Label>
                <div className="grid gap-2 sm:grid-cols-2">
                  {resumeLayouts.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => changeLayout(item.id)}
                      className={cn(
                        "rounded-md border bg-background p-3 text-left text-sm transition-colors hover:border-primary",
                        layout === item.id && "border-primary bg-secondary"
                      )}
                      aria-pressed={layout === item.id}
                    >
                      <span className="flex items-center gap-2 font-medium">
                        <LayoutTemplate className="h-4 w-4" />
                        {item.title}
                      </span>
                      <span className="mt-1 block text-xs text-muted-foreground">{item.description}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-3">
                <Label>Template</Label>
                <div className="grid gap-2">
                  <button
                    type="button"
                    onClick={() => selectTemplate("")}
                    className={cn(
                      "rounded-md border bg-background p-3 text-left text-sm transition-colors hover:border-primary",
                      !form.watch("templateId") && "border-primary bg-secondary"
                    )}
                  >
                    <span className="font-medium">Modern default</span>
                    <span className="mt-1 block text-xs text-muted-foreground">Free clean layout for most applications.</span>
                  </button>
                  {templates.map((template) => (
                    <button
                      key={template.id}
                      type="button"
                      onClick={() => selectTemplate(template.id)}
                      className={cn(
                        "rounded-md border bg-background p-3 text-left text-sm transition-colors hover:border-primary",
                        form.watch("templateId") === template.id && "border-primary bg-secondary"
                      )}
                    >
                      <span className="flex items-center justify-between gap-3">
                        <span className="font-medium">{template.name}</span>
                        <span className="text-xs uppercase text-muted-foreground">Open</span>
                      </span>
                      <span className="mt-1 block text-xs text-muted-foreground">{template.description}</span>
                    </button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        ) : null}

        {currentStep === "customize" ? (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Palette className="h-5 w-5" />
                Customize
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

              <div className="grid gap-3">
                <Label>Signature</Label>
                <Input placeholder="Typed signature" {...form.register("data.customization.signatureText")} />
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

        {currentStep === "review" ? (
          <>
        {runtimeConfig.features.ats ? (
          <AtsPanel data={previewData} resumeId={resumeId} canUse={canSave} />
        ) : null}

        {runtimeConfig.features.coverLetters ? (
          <CoverLetterPanel data={previewData} resumeId={resumeId} canUse={canSave} />
        ) : null}
          </>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-card p-3">
          <Button type="button" variant="outline" onClick={goPrevious} disabled={stepIndex() === 0}>
            <ChevronLeft className="h-4 w-4" />
            Back
          </Button>
          <div className="flex flex-wrap gap-2">
            {builderSteps[stepIndex()]?.optional ? (
              <Button type="button" variant="ghost" onClick={skipCurrentStep}>
                Skip
              </Button>
            ) : null}
            {currentStep !== "review" ? (
              <Button type="button" onClick={goNext}>
                Next
                <ChevronRight className="h-4 w-4" />
              </Button>
            ) : null}
          </div>
        </div>

        {message ? <p className="rounded-md bg-secondary p-3 text-sm">{message}</p> : null}

        <div className="flex flex-wrap gap-2">
          {mode === "manual" ? <AiAssistantModal onGenerated={applyAiData} triggerLabel="Use AI Instead" /> : null}
          <Button type="button" variant="outline" onClick={downloadPdf}>
            <Download className="h-4 w-4" />
            Download PDF
          </Button>
          <Button type="submit" disabled={!canSave || isPending}>
            <Save className="h-4 w-4" />
            {canSave ? (resumeId ? "Update Resume" : "Save Resume") : "Login to Save"}
          </Button>
        </div>
      </form>

      <div className="xl:sticky xl:top-20 xl:self-start">
        <ResumePreview data={previewData} layout={layout} />
      </div>
    </div>
  );
}
