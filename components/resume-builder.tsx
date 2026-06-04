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
  ListPlus,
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

const johnDoeSample: ResumeFormInput = {
  title: "John Doe CV",
  templateId: undefined,
  layout: "executive",
  data: johnDoeResumeData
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

function isBuilderStepId(value?: string | null): value is BuilderStepId {
  return builderSteps.some((step) => step.id === value);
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
    customSections: data.customSections ?? []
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
  initialStep,
  resumeId,
  saveMode = "resume",
  runtimeConfig = defaultBuilderConfig
}: {
  templates: TemplateSummary[];
  canSave: boolean;
  initialValues?: ResumeFormInput;
  initialTemplateId?: string;
  initialStep?: string;
  resumeId?: string;
  saveMode?: "resume" | "profile";
  runtimeConfig?: BuilderRuntimeConfig;
}) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [mode, setMode] = useState<"ai" | "manual">(resumeId || saveMode === "profile" ? "manual" : "ai");
  const [currentStep, setCurrentStep] = useState<BuilderStepId>(() => (isBuilderStepId(initialStep) ? initialStep : "start"));
  const [selectedProfessionId, setSelectedProfessionId] = useState("");
  const [photoCropSource, setPhotoCropSource] = useState("");
  const [isPhotoCropOpen, setIsPhotoCropOpen] = useState(false);
  const [isPdfThankYouOpen, setIsPdfThankYouOpen] = useState(false);
  const [layout, setLayout] = useState<ResumeLayout>(() => {
    const template = templates.find((item) => item.id === (initialTemplateId ?? initialValues.templateId));
    return initialValues.layout ?? getLayoutForTemplate(template?.slug);
  });
  const localDraftIdRef = useRef<string | null>(null);
  const localDraftServerIdRef = useRef<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const normalizedInitialData = normalizeResumeData(initialValues.data as ResumeData);
  const defaultValues = {
    ...initialValues,
    templateId: initialTemplateId ?? initialValues.templateId,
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

    localDraftIdRef.current = draft.localId;
    localDraftServerIdRef.current = draft.serverId ?? null;
    form.reset({
      title: draft.title,
      templateId: draft.templateId,
      layout: draft.layout,
      data: normalizeResumeData(draft.data)
    });
    setLayout(draft.layout);
    setPreviewData(normalizeResumeData(draft.data));
    setMode("manual");
    setMessage(draft.serverId ? "Synced draft restored." : "Local draft restored.");
  }, [form, resumeId, runtimeConfig.features.guestDrafts, saveMode]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setPreviewData(data as ResumeData);
      form.setValue("title", buildResumeTitle(data as ResumeData), { shouldDirty: true });
    }, runtimeConfig.limits.autosaveDebounceMs);

    return () => window.clearTimeout(timeout);
  }, [data, runtimeConfig.limits.autosaveDebounceMs]);

  useEffect(() => {
    if (resumeId || saveMode === "profile" || !runtimeConfig.features.guestDrafts) return;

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
  }, [data, form, layout, resumeId, runtimeConfig.features.guestDrafts, runtimeConfig.limits.autosaveDebounceMs, runtimeConfig.limits.guestDrafts, saveMode, templateId, title]);

  function applyAiData(aiData: ResumeData) {
    const normalizedData = normalizeResumeData(aiData);
    form.setValue("data", normalizedData, { shouldValidate: true, shouldDirty: true });
    form.setValue("title", buildResumeTitle(normalizedData));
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

  function loadSampleProfile() {
    form.reset(johnDoeSample);
    setLayout("executive");
    setMode("manual");
    setMessage("Sample CV loaded. Edit any field, then download or save.");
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
      setMessage("Log in before adding a profile photo.");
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
    startTransition(async () => {
      if (saveMode === "profile") {
        const response = await fetch("/api/profile", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(values.data)
        });
        const body = await response.json();
        if (!response.ok) {
          setMessage(body.error ?? "Unable to save profile.");
          return;
        }

        setMessage("Profile saved.");
        router.refresh();
        return;
      }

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
        router.push(`/builder/${body.resume.id}?step=${currentStep}`);
      } else {
        router.refresh();
      }
    });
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
    setMode("manual");
    setMessage("Profile data applied to this resume. Review it before saving.");
  }

  async function updateProfileFromCurrentResume() {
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
      body: JSON.stringify(form.getValues("data"))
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

  async function downloadPdf() {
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
        body: JSON.stringify({ data: form.getValues("data"), layout })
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
      anchor.download = buildResumePdfFilename(form.getValues("data") as ResumeData);
      anchor.click();
      URL.revokeObjectURL(url);
      setIsPdfThankYouOpen(true);
    } catch {
      setMessage("Unable to generate the PDF. Please check your connection and try again.");
    }
  }

  const currentStepIndex = stepIndex();
  const activeStep = builderSteps[currentStepIndex];
  const nextStep = builderSteps[currentStepIndex + 1];
  const progressPercentage = Math.round((currentStepIndex / (builderSteps.length - 1)) * 100);

  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(480px,640px)_minmax(680px,1fr)] 2xl:grid-cols-[minmax(560px,720px)_minmax(760px,1fr)]">
      <ProfilePhotoCropDialog
        open={isPhotoCropOpen}
        source={photoCropSource}
        onOpenChange={setIsPhotoCropOpen}
        onCrop={saveCroppedPhoto}
      />
      <PdfThankYouDialog open={isPdfThankYouOpen} onOpenChange={setIsPdfThankYouOpen} />
      <form onSubmit={form.handleSubmit(save)} className="space-y-4">
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-sm font-semibold">
                Step {currentStepIndex + 1} of {builderSteps.length}: {activeStep.title}
              </p>
              <p className="text-xs text-muted-foreground">Complete each section to build your resume.</p>
            </div>
            <span className="rounded-full bg-primary/10 px-3 py-1 text-sm font-semibold text-primary">
              {progressPercentage}% complete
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
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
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
                    "flex min-h-12 w-full items-center gap-2 rounded-lg border px-3 text-left text-xs font-medium transition-all duration-200 hover:-translate-y-0.5 hover:border-primary hover:shadow-sm",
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
                    <span className="block">{step.title}</span>
                    <span className={cn("block text-[10px] font-normal opacity-70", active && "text-primary-foreground")}>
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

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2">
                <ListPlus className="h-5 w-5" />
                Additional Sections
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
                          <Textarea
                            placeholder="Field value or description"
                            aria-invalid={Boolean(getFieldMessage(`data.customSections.${sectionIndex}.fields.${fieldIndex}.value` as FieldPath<ResumeFormInput>))}
                            className={invalidFieldClass(`data.customSections.${sectionIndex}.fields.${fieldIndex}.value` as FieldPath<ResumeFormInput>)}
                            {...form.register(`data.customSections.${sectionIndex}.fields.${fieldIndex}.value`)}
                          />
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
          </>
        ) : null}

        {currentStep === "template" ? (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <LayoutTemplate className="h-5 w-5" />
                Choose Your Template
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Templates and layouts are now one choice. Browse with the arrows and your preview updates instantly.
              </p>
              <TemplateCarousel
                templates={templates}
                selectedId={selectedTemplateId}
                previewData={previewData}
                onSelect={(template) => selectTemplate(template.id)}
              />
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

        {currentStep === "review" ? (
          <>
        {runtimeConfig.features.ats ? (
          <AtsPanel data={previewData} resumeId={resumeId} canUse />
        ) : null}

        {runtimeConfig.features.coverLetters ? (
          <CoverLetterPanel data={previewData} resumeId={resumeId} canUse />
        ) : null}
          </>
        ) : null}
        </div>

        <div className="sticky bottom-3 z-20 flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card/95 p-3 shadow-lg backdrop-blur">
          <div className="min-w-0">
            <p className="text-sm font-semibold">{activeStep.title}</p>
            <p className="text-xs text-muted-foreground">{progressPercentage}% of your resume setup complete</p>
          </div>
          <div className="flex w-full flex-wrap gap-2 sm:w-auto">
            <Button
              type="button"
              variant="outline"
              onClick={goPrevious}
              disabled={currentStepIndex === 0}
              className="min-w-[104px] flex-1 sm:flex-none"
            >
              <ChevronLeft className="h-4 w-4" />
              Back
            </Button>
            {activeStep.optional ? (
              <Button type="button" variant="outline" onClick={skipCurrentStep} className="min-w-[104px] flex-1 sm:flex-none">
                Skip
              </Button>
            ) : null}
            {currentStep !== "review" ? (
              <Button type="button" onClick={goNext} className="min-w-[132px] flex-1 sm:flex-none">
                Next{nextStep ? `: ${nextStep.title}` : ""}
                <ChevronRight className="h-4 w-4" />
              </Button>
            ) : null}
          </div>
        </div>

        {message ? <p className="rounded-md bg-secondary p-3 text-sm">{message}</p> : null}

        <div className="flex flex-wrap gap-2">
          {mode === "manual" ? <AiAssistantModal onGenerated={applyAiData} triggerLabel="Use AI Instead" /> : null}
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
            Download PDF
          </Button>
          <Button type="submit" disabled={!canSave || isPending}>
            <Save className="h-4 w-4" />
            {canSave
              ? saveMode === "profile"
                ? "Save Profile"
                : resumeId
                  ? "Update Resume"
                  : "Save Resume"
              : "Login to Save"}
          </Button>
        </div>
      </form>

      <div className="xl:sticky xl:top-20 xl:self-start">
        <ResumePreview data={previewData} layout={layout} />
      </div>
    </div>
  );
}
