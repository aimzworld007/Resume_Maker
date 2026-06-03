import OpenAI from "openai";
import { z } from "zod";
import { getAiSettings } from "@/lib/edge-config";
import { ResumeData, emptyResumeData } from "@/types/resume";

const resumeAiSchema = z.object({
  personalInfo: z.object({
    fullName: z.string(),
    headline: z.string().optional(),
    email: z.string(),
    phone: z.string().optional(),
    location: z.string().optional(),
    website: z.string().optional(),
    linkedin: z.string().optional(),
    github: z.string().optional()
  }),
  summary: z.string(),
  experience: z.array(
    z.object({
      company: z.string(),
      role: z.string(),
      location: z.string().optional(),
      startDate: z.string(),
      endDate: z.string().optional(),
      current: z.boolean().optional(),
      bullets: z.array(z.string())
    })
  ),
  education: z.array(
    z.object({
      school: z.string(),
      degree: z.string(),
      location: z.string().optional(),
      startDate: z.string().optional(),
      endDate: z.string().optional()
    })
  ),
  skills: z.array(z.string()),
  projects: z.array(
    z.object({
      name: z.string(),
      url: z.string().optional(),
      description: z.string(),
      highlights: z.array(z.string())
    })
  ),
  certifications: z.array(
    z.object({
      name: z.string(),
      issuer: z.string(),
      issuedAt: z.string().optional()
    })
  ),
  languages: z.array(
    z.object({
      name: z.string(),
      proficiency: z.string()
    })
  ),
  references: z.array(
    z.object({
      name: z.string(),
      relation: z.string(),
      contact: z.string()
    })
  )
});

const client = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

const atsFindingsSchema = z.object({
  strengths: z.array(z.string()),
  gaps: z.array(z.string()),
  suggestions: z.array(z.string())
});

function withIds(data: z.infer<typeof resumeAiSchema>): ResumeData {
  return {
    personalInfo: data.personalInfo,
    summary: data.summary,
    experience: data.experience.map((item, index) => ({
      id: `exp-${index + 1}`,
      ...item
    })),
    education: data.education.map((item, index) => ({
      id: `edu-${index + 1}`,
      ...item
    })),
    skills: data.skills,
    projects: data.projects.map((item, index) => ({
      id: `project-${index + 1}`,
      ...item
    })),
    certifications: data.certifications.map((item, index) => ({
      id: `cert-${index + 1}`,
      ...item
    })),
    languages: data.languages.map((item, index) => ({
      id: `lang-${index + 1}`,
      ...item
    })),
    references: data.references.map((item, index) => ({
      id: `ref-${index + 1}`,
      ...item
    }))
  };
}

export async function generateResumeFromPrompt(prompt: string, targetRole?: string) {
  if (!client) {
    return {
      ...emptyResumeData,
      personalInfo: {
        fullName: "Guest Candidate",
        headline: targetRole ?? "Professional Candidate",
        email: "candidate@example.com"
      },
      summary:
        "Results-oriented professional with a record of delivering measurable outcomes, collaborating across teams, and adapting quickly to business priorities.",
      skills: ["Leadership", "Communication", "Project Management", "Data Analysis"]
    };
  }

  const { resumeModel } = await getAiSettings();
  const response = await client.chat.completions.create({
    model: resumeModel,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content:
          "Create an ATS-friendly resume JSON object. Keep bullet points accomplishment-focused and quantified where possible."
      },
      {
        role: "user",
        content: `Target role: ${targetRole ?? "not specified"}\nCandidate prompt:\n${prompt}\nReturn only JSON matching the requested resume shape.`
      }
    ]
  });

  const raw = response.choices[0]?.message.content ?? "{}";
  return withIds(resumeAiSchema.parse(JSON.parse(raw)));
}

export async function analyzeAts(data: ResumeData, jobDescription: string) {
  if (!client) {
    return {
      score: 72,
      findings: {
        strengths: ["Clear structure", "Relevant skill keywords"],
        gaps: ["Add more measurable impact", "Mirror more job description terminology"],
        suggestions: ["Add 2-3 quantified bullets", "Include core tools from the job post"]
      }
    };
  }

  const { premiumModel } = await getAiSettings();
  const response = await client.chat.completions.create({
    model: premiumModel,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content:
          "You are an ATS resume analyst. Return JSON with integer score 0-100 and findings containing strengths, gaps, and suggestions arrays."
      },
      {
        role: "user",
        content: JSON.stringify({ resume: data, jobDescription })
      }
    ]
  });

  return z
    .object({
      score: z.number().int().min(0).max(100),
      findings: atsFindingsSchema
    })
    .parse(JSON.parse(response.choices[0]?.message.content ?? "{}"));
}

export async function generateCoverLetter(input: {
  data: ResumeData;
  jobTitle: string;
  company: string;
  jobDescription?: string;
}) {
  if (!client) {
    return `Dear Hiring Team,\n\nI am excited to apply for the ${input.jobTitle} role at ${input.company}. My background aligns well with the needs of the position, and I would welcome the opportunity to contribute measurable results.\n\nSincerely,\n${input.data.personalInfo.fullName || "Candidate"}`;
  }

  const { premiumModel } = await getAiSettings();
  const response = await client.chat.completions.create({
    model: premiumModel,
    messages: [
      {
        role: "system",
        content:
          "Write a concise, professional cover letter under 350 words. Do not invent employers or credentials."
      },
      {
        role: "user",
        content: JSON.stringify(input)
      }
    ]
  });

  return response.choices[0]?.message.content ?? "";
}

export async function rewriteResumeSection(input: {
  text: string;
  targetRole?: string;
  tone?: "concise" | "executive" | "technical";
}) {
  if (!client) {
    return `${input.text.trim()} Improved with clearer impact, stronger action verbs, and role-aligned keywords.`;
  }

  const { premiumModel } = await getAiSettings();
  const response = await client.chat.completions.create({
    model: premiumModel,
    messages: [
      {
        role: "system",
        content:
          "Rewrite resume content to be concise, specific, ATS-friendly, and truthful. Preserve the original facts."
      },
      {
        role: "user",
        content: JSON.stringify(input)
      }
    ]
  });

  return response.choices[0]?.message.content ?? input.text;
}
