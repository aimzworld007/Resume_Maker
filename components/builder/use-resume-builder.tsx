"use client";

// State and actions of the resume builder (moved from resume-builder.tsx).
import { scrollBehavior } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/lib/i18n";
import { ResumeData, ResumeLayout, TemplateSummary } from "@/types/resume";
import { type FormEvent, useCallback, useEffect, useRef, useState, useTransition } from "react";
import { getLayoutForTemplate } from "@/lib/template-layout";
import { type FieldPath, useFieldArray, useForm, useWatch } from "react-hook-form";
import { ResumeFormInput, resumeCreateSchema } from "@/schemas/resume";
import { zodResolver } from "@hookform/resolvers/zod";
import { buildResumePdfFilename, buildResumeTitle } from "@/lib/resume-title";
import { getActiveDraft, upsertLocalDraft } from "@/lib/resume-drafts";
import { trackEvent } from "@/lib/track-event";
import { CvTitleCard } from "@/components/builder/cv-title-card";
import { johnDoeResumeData } from "@/lib/sample-resume";
import { AiRewriteSection, BuilderRuntimeConfig, BuilderStepId, ImportSource, StartingPoint, builderSteps, compactOptionalResumeData, defaultBuilderConfig, hasMeaningfulResumeData, isBuilderStepId, normalizeResumeData, professionOptions, readJsonResponse, requiredStepFields, starter } from "@/components/builder/builder-shared";

export function useResumeBuilder({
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
    window.scrollTo({ top: 0, behavior: scrollBehavior() });
  }

  useEffect(() => {
    const bar = stepBarRef.current;
    const active = bar?.querySelector<HTMLElement>('[data-active-step="true"]');
    if (bar && active) {
      bar.scrollTo({ left: active.offsetLeft - bar.clientWidth / 2 + active.clientWidth / 2, behavior: scrollBehavior() });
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

  return {
    router,
    t,
    normalizedInitialData,
    initialSelectedTemplateId,
    message,
    setMessage,
    aiFieldError,
    setAiFieldError,
    aiFieldPending,
    setAiFieldPending,
    currentStep,
    setCurrentStep,
    startingPoint,
    setStartingPoint,
    selectedProfessionId,
    setSelectedProfessionId,
    photoCropSource,
    setPhotoCropSource,
    isPhotoCropOpen,
    setIsPhotoCropOpen,
    isPdfThankYouOpen,
    setIsPdfThankYouOpen,
    isAccountReminderOpen,
    setIsAccountReminderOpen,
    hasShownAccountReminder,
    setHasShownAccountReminder,
    isLinkedinHelpOpen,
    setIsLinkedinHelpOpen,
    importSource,
    setImportSource,
    importError,
    setImportError,
    layout,
    setLayout,
    localDraftIdRef,
    localDraftServerIdRef,
    serverAutosaveIdRef,
    serverAutosaveBodyRef,
    serverAutosaveInFlightRef,
    serverAutosaveUrlSyncedRef,
    isPending,
    startTransition,
    defaultValues,
    form,
    experienceFields,
    educationFields,
    certificationFields,
    projectFields,
    languageFields,
    referenceFields,
    customSectionFields,
    politicalActivityFields,
    socialLinkFields,
    showPassport,
    setShowPassport,
    showDrivingLicense,
    setShowDrivingLicense,
    showEmiratesId,
    setShowEmiratesId,
    customizeChoice,
    setCustomizeChoice,
    missingFields,
    setMissingFields,
    sendCvChoice,
    setSendCvChoice,
    isPreviewOpen,
    setIsPreviewOpen,
    previewZoom,
    setPreviewZoom,
    dialogZoom,
    setDialogZoom,
    autosaveStatus,
    setAutosaveStatus,
    shareUrl,
    setShareUrl,
    isPublishingShare,
    setIsPublishingShare,
    data,
    title,
    templateId,
    previewData,
    setPreviewData,
    photo,
    signatureImage,
    accentColor,
    textColor,
    headingColor,
    fontFamily,
    fontWeight,
    signatureFont,
    signatureSize,
    customSections,
    generatedTitle,
    selectedTemplateId,
    selectedTemplate,
    saveCurrentLocalDraft,
    applyAiData,
    applyImportedData,
    importCvFile,
    uid,
    mergeUniqueValues,
    applyProfessionPreset,
    splitListText,
    applyAiSection,
    applyAiSkills,
    applyAiBullets,
    applyAiLayout,
    stepBarRef,
    visibleSteps,
    stepIndex,
    getFieldMessage,
    invalidFieldClass,
    suggestFieldValue,
    firstInvalidStep,
    goToStep,
    missingRequiredFor,
    goNext,
    goToStepGuarded,
    goPrevious,
    skipCurrentStep,
    changeLayout,
    addCustomField,
    removeCustomField,
    uploadPhoto,
    saveCroppedPhoto,
    removePhoto,
    uploadSignature,
    save,
    submitForm,
    applyProfile,
    updateProfileFromCurrentResume,
    selectTemplate,
    openAccountReminder,
    downloadPdf,
    currentStepIndex,
    activeStep,
    nextStep,
    progressPercentage,
    cvTitleCard,
    showSamplePreview,
    displayPreviewData,
    templates,
    canSave,
    initialValues,
    initialTemplateId,
    initialStep,
    resumeId,
    saveMode,
    aiEnabled,
    runtimeConfig
  };
}

export type ResumeBuilderState = ReturnType<typeof useResumeBuilder>;
