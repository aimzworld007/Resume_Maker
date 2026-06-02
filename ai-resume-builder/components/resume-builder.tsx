"use client";

import { useMemo, useState, useTransition } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Download, Save } from "lucide-react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { AiAssistantModal } from "@/components/ai-assistant-modal";
import { ResumePreview } from "@/components/resume-preview";
import { resumeCreateSchema, ResumeFormInput } from "@/schemas/resume";
import { emptyResumeData, ResumeData, TemplateSummary } from "@/types/resume";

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

export function ResumeBuilder({
  templates,
  canSave
}: {
  templates: TemplateSummary[];
  canSave: boolean;
}) {
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();
  const form = useForm<ResumeFormInput>({
    resolver: zodResolver(resumeCreateSchema),
    defaultValues: starter
  });

  const data = form.watch("data");
  const previewData = useMemo(() => data as ResumeData, [data]);

  function applyAiData(aiData: ResumeData) {
    form.setValue("data", aiData, { shouldValidate: true, shouldDirty: true });
    form.setValue("title", `${aiData.personalInfo.fullName || "AI"} Resume`);
  }

  function save(values: ResumeFormInput) {
    setMessage("");
    startTransition(async () => {
      const response = await fetch("/api/resumes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values)
      });
      const body = await response.json();
      setMessage(response.ok ? "Resume saved." : body.error ?? "Unable to save resume.");
    });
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
      body: JSON.stringify(form.getValues("data"))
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
        <Card>
          <CardHeader>
            <CardTitle>Resume Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="title">Title</Label>
              <Input id="title" {...form.register("title")} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="template">Template</Label>
              <select
                id="template"
                className="h-10 rounded-md border bg-background px-3 text-sm"
                {...form.register("templateId")}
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
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <Input placeholder="Full name" {...form.register("data.personalInfo.fullName")} />
            <Input placeholder="Headline" {...form.register("data.personalInfo.headline")} />
            <Input placeholder="Email" {...form.register("data.personalInfo.email")} />
            <Input placeholder="Phone" {...form.register("data.personalInfo.phone")} />
            <Input placeholder="Location" {...form.register("data.personalInfo.location")} />
            <Input placeholder="LinkedIn URL" {...form.register("data.personalInfo.linkedin")} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Profile</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea placeholder="Professional summary" {...form.register("data.summary")} />
            <Input placeholder="Skills, comma separated" onChange={(event) => form.setValue("data.skills", event.target.value.split(",").map((skill) => skill.trim()).filter(Boolean))} />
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
          <AiAssistantModal onGenerated={applyAiData} />
          <Button type="button" variant="outline" onClick={downloadPdf}>
            <Download className="h-4 w-4" />
            Download PDF
          </Button>
          <Button type="submit" disabled={!canSave || isPending}>
            <Save className="h-4 w-4" />
            {canSave ? "Save Resume" : "Login to Save"}
          </Button>
        </div>
      </form>

      <div className="xl:sticky xl:top-20 xl:self-start">
        <ResumePreview data={previewData} />
      </div>
    </div>
  );
}
