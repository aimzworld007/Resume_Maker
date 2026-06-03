"use client";

import { useMemo, useState, useTransition } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Download, ImagePlus, LayoutTemplate, PencilLine, Save, Sparkles, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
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

const starter: ResumeFormInput = {
  title: "Untitled Resume",
  templateId: undefined,
  data: {
    ...emptyResumeData,
    personalInfo: { fullName: "", email: "" },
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
  }
];

export function ResumeBuilder({
  templates,
  canSave,
  initialValues = starter,
  resumeId
}: {
  templates: TemplateSummary[];
  canSave: boolean;
  initialValues?: ResumeFormInput;
  resumeId?: string;
}) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [mode, setMode] = useState<"ai" | "manual">(resumeId ? "manual" : "ai");
  const [layout, setLayout] = useState<ResumeLayout>(() => {
    const template = templates.find((item) => item.id === initialValues.templateId);
    return template?.slug === "corporate" ? "corporate" : "modern";
  });
  const [isPending, startTransition] = useTransition();
  const form = useForm<ResumeFormInput>({
    resolver: zodResolver(resumeCreateSchema),
    defaultValues: initialValues
  });

  const data = form.watch("data");
  const previewData = useMemo(() => data as ResumeData, [data]);
  const photo = form.watch("data.personalInfo.photo");

  function applyAiData(aiData: ResumeData) {
    form.setValue("data", aiData, { shouldValidate: true, shouldDirty: true });
    form.setValue("title", `${aiData.personalInfo.fullName || "AI"} Resume`);
    setMessage("AI draft generated. Review it, pick a layout, then download or save.");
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

  function save(values: ResumeFormInput) {
    setMessage("");
    startTransition(async () => {
      const response = await fetch(resumeId ? `/api/resumes/${resumeId}` : "/api/resumes", {
        method: resumeId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values)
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
    if (template?.slug === "corporate") {
      setLayout("corporate");
    }
  }

  async function downloadPdf() {
    const valid = await form.trigger("data");
    if (!valid) {
      setMessage("Complete the required resume fields before PDF export.");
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
    anchor.download = "resume.pdf";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(360px,520px)_1fr]">
      <form onSubmit={form.handleSubmit(save)} className="space-y-4">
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
            <CardTitle>Resume Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="title">Title</Label>
              <Input id="title" {...form.register("title")} />
            </div>
            <div className="grid gap-3">
              <Label>CV Layout</Label>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                {resumeLayouts.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setLayout(item.id)}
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
            <div className="grid gap-2">
              <Label htmlFor="template">Template</Label>
              <select
                id="template"
                className="h-10 rounded-md border bg-background px-3 text-sm"
                value={form.watch("templateId") ?? ""}
                onChange={(event) => selectTemplate(event.target.value)}
              >
                <option value="">Modern default</option>
                {templates.map((template) => (
                  <option key={template.id} value={template.id}>
                    {template.name} {template.tier === "PREMIUM" ? "(Premium)" : ""}
                  </option>
                ))}
              </select>
            </div>
          </CardContent>
        </Card>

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
              <Input placeholder="Full name" {...form.register("data.personalInfo.fullName")} />
              <Input placeholder="Headline" {...form.register("data.personalInfo.headline")} />
              <Input placeholder="Email" {...form.register("data.personalInfo.email")} />
              <Input placeholder="Phone" {...form.register("data.personalInfo.phone")} />
              <Input placeholder="Location" {...form.register("data.personalInfo.location")} />
              <Input placeholder="LinkedIn URL" {...form.register("data.personalInfo.linkedin")} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Profile</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea placeholder="Professional summary" {...form.register("data.summary")} />
            <Input
              placeholder="Skills, comma separated"
              value={form.watch("data.skills").join(", ")}
              onChange={(event) => form.setValue("data.skills", event.target.value.split(",").map((skill) => skill.trim()).filter(Boolean))}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Experience</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input placeholder="Role" {...form.register("data.experience.0.role")} />
            <Input placeholder="Company" {...form.register("data.experience.0.company")} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input placeholder="Start date" {...form.register("data.experience.0.startDate")} />
              <Input placeholder="End date" {...form.register("data.experience.0.endDate")} />
            </div>
            <Textarea placeholder="Impact bullet" {...form.register("data.experience.0.bullets.0")} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Education</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input placeholder="Degree" {...form.register("data.education.0.degree")} />
            <Input placeholder="School" {...form.register("data.education.0.school")} />
          </CardContent>
        </Card>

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
