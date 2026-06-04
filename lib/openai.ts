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
    hobbies: [],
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
    })),
    customSections: []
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

export async function importResumeFromCvText(text: string) {
  if (client) {
    return generateResumeFromPrompt(
      `Import this existing CV faithfully. Do not invent employers, dates, qualifications, or achievements. Preserve the candidate's facts and organize them into the resume structure.\n\n${text}`
    );
  }

  const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const email = text.match(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/i)?.[0] ?? "candidate@example.com";
  const phone = text.match(/(?:\+?\d[\d\s().-]{7,}\d)/)?.[0]?.trim();
  const fullName = lines.find((line) => !line.includes("@") && !/\d{3}/.test(line) && line.length >= 2 && line.length <= 80) ?? "Candidate";
  const headline = lines.find((line) => line !== fullName && !line.includes("@") && line.length >= 3 && line.length <= 120);
  const summaryText = lines.filter((line) => line !== fullName && line !== headline && !line.includes(email)).slice(0, 5).join(" ");

  return {
    ...emptyResumeData,
    personalInfo: {
      fullName,
      headline: headline ?? "Professional Candidate",
      email,
      phone
    },
    summary:
      summaryText.length >= 20
        ? summaryText.slice(0, 1200)
        : "Professional candidate with experience and qualifications imported from an existing CV.",
    skills: []
  };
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

export async function analyzeResumeQuality(data: ResumeData) {
  if (!client) {
    const suggestions = [
      data.summary.length < 80 ? "Expand the professional summary with role focus and measurable value." : "",
      data.experience.some((item) => item.bullets.every((bullet) => !/\d/.test(bullet)))
        ? "Add measurable results to experience bullets where possible."
        : "",
      data.skills.length < 6 ? "Add more role-specific skills and tools." : "",
      !data.personalInfo.linkedin ? "Add a LinkedIn profile when it supports your application." : ""
    ].filter(Boolean);

    return {
      score: Math.max(55, 88 - suggestions.length * 8),
      findings: {
        strengths: ["Readable resume structure", "Core professional sections are present"],
        gaps: suggestions,
        suggestions: suggestions.length ? suggestions : ["Tailor keywords and achievements for each target role."]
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
          "Analyze this resume for overall quality without a job description. Return JSON with integer score 0-100 and findings containing strengths, gaps, and suggestions arrays. Focus on clarity, measurable impact, completeness, ATS readability, and actionable improvements."
      },
      {
        role: "user",
        content: JSON.stringify({ resume: data })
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
