import { AiProvider } from "@prisma/client";
import { z } from "zod";
import { getAiRuntimeConfig, type AiRuntimeConfig } from "@/lib/ai-settings";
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

const atsFindingsSchema = z.object({
  strengths: z.array(z.string()),
  gaps: z.array(z.string()),
  suggestions: z.array(z.string()),
  keywords: z.array(z.string()).optional(),
  missingKeywords: z.array(z.string()).optional(),
  repeatedWeakVerbs: z.array(z.object({
    verb: z.string(),
    count: z.number().int().min(1)
  })).optional(),
  sectionCompleteness: z.array(z.object({
    section: z.string(),
    status: z.enum(["complete", "partial", "missing"]),
    detail: z.string()
  })).optional(),
  measurableImpact: z.object({
    count: z.number().int().min(0),
    totalBullets: z.number().int().min(0),
    examples: z.array(z.string()).optional()
  }).optional(),
  formattingRisks: z.array(z.string()).optional(),
  jobMatchPercentage: z.number().int().min(0).max(100).optional()
});

type RewriteTone = "professional" | "concise" | "executive" | "technical" | "fresher";

const rewriteSectionSchema = z.object({
  text: z.string(),
  suggestions: z.array(z.string()).optional()
});

const fieldSuggestionSchema = z.object({
  text: z.string(),
  suggestions: z.array(z.string()).optional()
});

const bulletGeneratorSchema = z.object({
  bullets: z.array(z.string()).min(1).max(6)
});

const keywordSuggestionSchema = z.object({
  keywords: z.array(z.string()).max(30),
  missingKeywords: z.array(z.string()).max(30),
  suggestedSkills: z.array(z.string()).max(20)
});

const translationSchema = z.object({
  data: resumeAiSchema
});

const templateRecommendationSchema = z.object({
  layout: z.enum([
    "modern",
    "classic",
    "compact",
    "corporate",
    "executive",
    "uae-gulf",
    "docx-minimalist",
    "docx-executive",
    "docx-professional",
    "docx-elon",
    "docx-fresher",
    "docx-modern",
    "docx-pro",
    "3d-template"
  ]),
  rationale: z.string(),
  alternatives: z.array(z.string()).optional()
});

const interviewPrepSchema = z.object({
  questions: z.array(
    z.object({
      question: z.string(),
      focus: z.string(),
      answerHint: z.string()
    })
  )
});

type ChatMessage = {
  role: "system" | "user";
  content: string;
};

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

function fallbackResume(targetRole?: string): ResumeData {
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

async function parseProviderError(response: Response) {
  const text = await response.text().catch(() => "");
  return `${response.status} ${response.statusText}${text ? `: ${text.slice(0, 500)}` : ""}`;
}

function parseJsonObject(raw: string) {
  const trimmed = raw.trim();
  if (!trimmed) throw new Error("AI provider returned an empty response.");

  try {
    return JSON.parse(trimmed);
  } catch {
    const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i)?.[1]?.trim();
    if (fenced) return JSON.parse(fenced);

    const start = trimmed.indexOf("{");
    const end = trimmed.lastIndexOf("}");
    if (start >= 0 && end > start) return JSON.parse(trimmed.slice(start, end + 1));

    throw new Error("AI provider returned invalid JSON.");
  }
}

async function completeOpenAi(config: AiRuntimeConfig, messages: ChatMessage[], json: boolean) {
  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.apiKey}`
    },
    body: JSON.stringify({
      model: config.model,
      ...(json ? { response_format: { type: "json_object" } } : {}),
      messages
    })
  });

  if (!response.ok) {
    throw new Error(`OpenAI request failed: ${await parseProviderError(response)}`);
  }

  const body = await response.json();
  return body?.choices?.[0]?.message?.content ?? "";
}

async function completeOpenRouter(config: AiRuntimeConfig, messages: ChatMessage[], json: boolean) {
  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.apiKey}`,
      "HTTP-Referer": process.env.NEXT_PUBLIC_APP_URL ?? process.env.NEXTAUTH_URL ?? "https://buildcv.online",
      "X-OpenRouter-Title": "BuildCV.online"
    },
    body: JSON.stringify({
      model: config.model,
      ...(json ? { response_format: { type: "json_object" } } : {}),
      messages
    })
  });

  if (!response.ok) {
    throw new Error(`OpenRouter request failed: ${await parseProviderError(response)}`);
  }

  const body = await response.json();
  return body?.choices?.[0]?.message?.content ?? "";
}

async function completeGemini(config: AiRuntimeConfig, messages: ChatMessage[], json: boolean) {
  const system = messages.filter((message) => message.role === "system").map((message) => message.content).join("\n\n");
  const user = messages.filter((message) => message.role === "user").map((message) => message.content).join("\n\n");
  const prompt = system ? `${system}\n\n${user}` : user;
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(config.model)}:generateContent?key=${encodeURIComponent(config.apiKey)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: json ? { responseMimeType: "application/json" } : undefined
      })
    }
  );

  if (!response.ok) {
    throw new Error(`Gemini request failed: ${await parseProviderError(response)}`);
  }

  const body = await response.json();
  return body?.candidates?.[0]?.content?.parts?.map((part: { text?: string }) => part.text ?? "").join("") ?? "";
}

async function completeAi(userId: string | null | undefined, messages: ChatMessage[], options?: { json?: boolean }) {
  const config = await getAiRuntimeConfig(userId).catch(() => null);
  if (!config) return null;

  if (config.provider === AiProvider.GEMINI) {
    return completeGemini(config, messages, Boolean(options?.json));
  }

  if (config.provider === AiProvider.OPENROUTER) {
    return completeOpenRouter(config, messages, Boolean(options?.json));
  }

  return completeOpenAi(config, messages, Boolean(options?.json));
}

export async function generateResumeFromPrompt(prompt: string, targetRole?: string, userId?: string | null) {
  const raw = await completeAi(
    userId,
    [
      {
        role: "system",
        content:
          "Create an ATS-friendly resume JSON object. Keep bullet points accomplishment-focused and quantified where possible."
      },
      {
        role: "user",
        content: `Target role: ${targetRole ?? "not specified"}\nCandidate prompt:\n${prompt}\nReturn only JSON matching the requested resume shape.`
      }
    ],
    { json: true }
  );

  if (!raw) return fallbackResume(targetRole);

  return withIds(resumeAiSchema.parse(parseJsonObject(raw)));
}

export async function getAiConnectionStatus(userId?: string | null) {
  const config = await getAiRuntimeConfig(userId).catch(() => null);
  if (!config) {
    return {
      connected: false,
      source: null,
      provider: null,
      model: null
    };
  }

  return {
    connected: true,
    source: config.source,
    provider: config.provider,
    model: config.model
  };
}

function fallbackFieldSuggestion(input: {
  fieldLabel: string;
  currentValue?: string;
  section?: string;
  targetRole?: string;
}) {
  const value = input.currentValue?.trim();
  if (value) {
    return {
      text: improveTextFallback(value, "professional"),
      suggestions: ["AI provider is not configured, so this local suggestion only cleaned up the wording."]
    };
  }

  const role = input.targetRole?.trim() || "the target role";
  const label = input.fieldLabel.toLowerCase();
  if (label.includes("summary") || input.section === "summary") {
    return {
      text: `Motivated professional focused on ${role}, with strong communication, problem-solving, and reliable delivery across daily responsibilities.`,
      suggestions: ["Replace this with your exact experience, tools, and measurable achievements."]
    };
  }
  if (label.includes("skill")) {
    return {
      text: "Communication, Teamwork, Problem Solving, Time Management",
      suggestions: ["Adjust the skills to match the job description and your real strengths."]
    };
  }
  if (label.includes("bullet") || label.includes("achievement")) {
    return {
      text: `Delivered ${role} responsibilities with attention to quality, deadlines, and stakeholder needs.`,
      suggestions: ["Add a real metric if you can verify it."]
    };
  }

  return {
    text: "",
    suggestions: ["AI provider is not configured. Continue manually or add an API key in AI settings."]
  };
}

function normalizeFieldSuggestionResult(
  result: z.infer<typeof fieldSuggestionSchema>,
  input: {
    fieldLabel: string;
    currentValue?: string;
    section?: string;
    targetRole?: string;
  }
) {
  const label = input.fieldLabel.trim().toLowerCase();
  const currentValue = input.currentValue?.trim().toLowerCase();
  const text = result.text.trim();
  const firstSuggestion = result.suggestions?.find((item) => item.trim().length > 0)?.trim();

  if ((!text || text.toLowerCase() === label || (currentValue && text.toLowerCase() === currentValue)) && firstSuggestion) {
    return {
      ...result,
      text: firstSuggestion
    };
  }

  if (!text) return fallbackFieldSuggestion(input);

  return {
    ...result,
    text
  };
}

export async function suggestResumeField(
  input: {
    fieldLabel: string;
    currentValue?: string;
    section?: string;
    targetRole?: string;
    resume?: ResumeData;
  },
  userId?: string | null
) {
  const raw = await completeAi(
    userId,
    [
      {
        role: "system",
        content:
          "Suggest one resume field value only. Preserve supplied facts, do not invent employers, dates, credentials, links, or metrics. Return JSON with text and suggestions."
      },
      {
        role: "user",
        content: JSON.stringify({
          fieldLabel: input.fieldLabel,
          currentValue: input.currentValue,
          section: input.section,
          targetRole: input.targetRole,
          resume: input.resume
        })
      }
    ],
    { json: true }
  ).catch((error) => {
    console.warn("AI field suggestion provider request failed", error);
    return null;
  });

  if (!raw) return fallbackFieldSuggestion(input);

  try {
    return normalizeFieldSuggestionResult(fieldSuggestionSchema.parse(parseJsonObject(raw)), input);
  } catch {
    return fallbackFieldSuggestion(input);
  }
}

export async function importResumeFromCvText(text: string, userId?: string | null) {
  const config = await getAiRuntimeConfig(userId).catch(() => null);
  if (config) {
    try {
      return await generateResumeFromPrompt(
        `Import this existing CV faithfully. It may be a LinkedIn-exported PDF, Word DOCX, PDF, or plain text CV. Do not invent employers, dates, qualifications, or achievements. Preserve the candidate's facts, extract contact links, skills, experience, education, certifications, languages, and projects where present, and organize them into the resume structure.\n\n${text}`,
        undefined,
        userId
      );
    } catch {
      // Continue with the deterministic parser when AI or provider configuration is unavailable.
    }
  }

  const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const email = text.match(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/i)?.[0] ?? "candidate@example.com";
  const phone = text.match(/(?:\+?\d[\d\s().-]{7,}\d)/)?.[0]?.trim();
  const urls = [...text.matchAll(/https?:\/\/[^\s)>,]+/gi)].map((match) => match[0].replace(/[.,;]+$/, ""));
  const linkedin = urls.find((url) => /linkedin\.com/i.test(url));
  const github = urls.find((url) => /github\.com/i.test(url));
  const website = urls.find((url) => !/linkedin\.com|github\.com/i.test(url));
  const sectionMap = collectCvSections(lines);
  const fullName = guessFullName(lines, email);
  const headline = guessHeadline(lines, fullName, email);
  const summaryText = guessSummary(lines, sectionMap, fullName, headline, email);
  const skills = extractSkillList(sectionMap);
  const experience = extractExperience(sectionMap);
  const education = extractEducation(sectionMap);
  const certifications = extractCertifications(sectionMap);
  const languages = extractLanguages(sectionMap);

  return {
    ...emptyResumeData,
    personalInfo: {
      fullName,
      headline: headline ?? "Professional Candidate",
      email,
      phone,
      website,
      linkedin,
      github
    },
    summary:
      summaryText.length >= 20
        ? summaryText.slice(0, 1200)
        : "Professional candidate with experience and qualifications imported from an existing CV.",
    experience,
    education,
    skills,
    certifications,
    languages
  };
}

function collectCvSections(lines: string[]) {
  const headings: Record<string, RegExp> = {
    summary: /^(summary|profile|professional profile|about|objective)$/i,
    experience: /^(experience|work experience|employment|employment history|professional experience|career history)$/i,
    education: /^(education|academic background|qualifications)$/i,
    skills: /^(skills|core skills|technical skills|competencies|expertise)$/i,
    certifications: /^(certifications|certificates|licenses|licences|training)$/i,
    languages: /^(languages)$/i,
    projects: /^(projects|portfolio)$/i
  };
  const sections: Record<string, string[]> = {};
  let active = "intro";

  for (const line of lines) {
    const key = Object.entries(headings).find(([, pattern]) => pattern.test(line))?.[0];
    if (key) {
      active = key;
      sections[active] ??= [];
      continue;
    }
    sections[active] ??= [];
    sections[active].push(line);
  }

  return sections;
}

function guessFullName(lines: string[], email: string) {
  return (
    lines.find(
      (line) =>
        line.length >= 2 &&
        line.length <= 80 &&
        !line.includes("@") &&
        !line.includes(email) &&
        !/^https?:/i.test(line) &&
        !/(resume|curriculum vitae|cv|linkedin|profile)/i.test(line) &&
        !/\d{3}/.test(line)
    ) ?? "Candidate"
  );
}

function guessHeadline(lines: string[], fullName: string, email: string) {
  return lines.find(
    (line) =>
      line !== fullName &&
      !line.includes("@") &&
      !line.includes(email) &&
      !/^https?:/i.test(line) &&
      line.length >= 3 &&
      line.length <= 120 &&
      !/^(summary|profile|experience|education|skills)$/i.test(line)
  );
}

function guessSummary(lines: string[], sections: Record<string, string[]>, fullName: string, headline: string | undefined, email: string) {
  const summary = sections.summary?.join(" ").trim();
  if (summary && summary.length >= 20) return summary;

  return lines
    .filter((line) => line !== fullName && line !== headline && !line.includes(email) && !/^https?:/i.test(line))
    .filter((line) => !/^(summary|profile|experience|education|skills|languages|certifications)$/i.test(line))
    .slice(0, 5)
    .join(" ");
}

function cleanListItem(value: string) {
  return value.replace(/^[-•*]\s*/, "").trim();
}

function extractSkillList(sections: Record<string, string[]>) {
  const skillText = (sections.skills ?? []).join("\n");
  return skillText
    .split(/[\n,;|]/)
    .map(cleanListItem)
    .filter((item) => item.length >= 2 && item.length <= 80)
    .slice(0, 40);
}

function extractExperience(sections: Record<string, string[]>) {
  const lines = sections.experience ?? [];
  if (!lines.length) return [];

  const entries: ResumeData["experience"] = [];
  let current: ResumeData["experience"][number] | null = null;

  for (const rawLine of lines) {
    const line = cleanListItem(rawLine);
    if (!line) continue;
    const looksLikeBullet = /^[-•*]/.test(rawLine) || line.length > 90;
    const hasDate = /\b(19|20)\d{2}\b|present|current/i.test(line);

    if (!looksLikeBullet && (hasDate || / at | - | \| /.test(line)) && entries.length < 8) {
      if (current) entries.push(current);
      const parts = line.split(/\s+\|\s+|\s+-\s+|\s+ at \s+/i).map((part) => part.trim()).filter(Boolean);
      current = {
        id: `exp-${entries.length + 1}`,
        role: parts[0] || "Professional Experience",
        company: parts[1] || "Company not specified",
        startDate: line.match(/\b(?:19|20)\d{2}\b/)?.[0] ?? "Not specified",
        endDate: /present|current/i.test(line) ? "Present" : "",
        current: /present|current/i.test(line),
        bullets: []
      };
      continue;
    }

    if (!current) {
      current = {
        id: "exp-1",
        role: "Professional Experience",
        company: "Company not specified",
        startDate: "Not specified",
        endDate: "",
        current: false,
        bullets: []
      };
    }
    if (current.bullets.length < 6) current.bullets.push(line.slice(0, 240));
  }

  if (current) entries.push(current);
  return entries
    .map((entry) => ({
      ...entry,
      bullets: entry.bullets.length ? entry.bullets : ["Responsibilities and achievements imported from the original CV."]
    }))
    .slice(0, 8);
}

function extractEducation(sections: Record<string, string[]>) {
  return (sections.education ?? [])
    .map(cleanListItem)
    .filter((line) => line.length >= 3)
    .slice(0, 6)
    .map((line, index) => {
      const parts = line.split(/\s+\|\s+|\s+-\s+|,\s+/).map((part) => part.trim()).filter(Boolean);
      return {
        id: `edu-${index + 1}`,
        degree: parts[0] || "Qualification",
        school: parts[1] || "Institution not specified",
        startDate: line.match(/\b(?:19|20)\d{2}\b/)?.[0] ?? "",
        endDate: ""
      };
    });
}

function extractCertifications(sections: Record<string, string[]>) {
  return (sections.certifications ?? [])
    .map(cleanListItem)
    .filter((line) => line.length >= 3)
    .slice(0, 8)
    .map((line, index) => ({
      id: `cert-${index + 1}`,
      name: line,
      issuer: "Issuer not specified",
      issuedAt: line.match(/\b(?:19|20)\d{2}\b/)?.[0] ?? ""
    }));
}

function extractLanguages(sections: Record<string, string[]>) {
  return (sections.languages ?? [])
    .flatMap((line) => line.split(/[,;|]/))
    .map(cleanListItem)
    .filter((line) => line.length >= 2)
    .slice(0, 10)
    .map((line, index) => {
      const [name, proficiency] = line.split(/\s+-\s+|:\s*/).map((part) => part.trim());
      return {
        id: `lang-${index + 1}`,
        name,
        proficiency: proficiency || "Professional"
      };
    });
}

function flattenResumeText(data: ResumeData) {
  return [
    data.personalInfo.fullName,
    data.personalInfo.headline,
    data.personalInfo.email,
    data.personalInfo.phone,
    data.personalInfo.location,
    data.personalInfo.website,
    data.personalInfo.linkedin,
    data.personalInfo.github,
    data.summary,
    ...data.skills,
    ...(data.hobbies ?? []),
    ...data.experience.flatMap((item) => [item.role, item.company, item.location, item.startDate, item.endDate, ...item.bullets]),
    ...data.education.flatMap((item) => [item.degree, item.school, item.location, item.startDate, item.endDate]),
    ...data.projects.flatMap((item) => [item.name, item.url, item.description, ...item.highlights]),
    ...data.certifications.flatMap((item) => [item.name, item.issuer, item.issuedAt]),
    ...data.languages.flatMap((item) => [item.name, item.proficiency]),
    ...data.references.flatMap((item) => [item.name, item.relation, item.contact]),
    ...(data.customSections ?? []).flatMap((section) => [section.title, ...section.fields.flatMap((field) => [field.label, field.value])])
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

function hasResumeText(value?: string | null) {
  return Boolean(value?.trim());
}

function buildSectionCompleteness(data: ResumeData) {
  const checks = [
    {
      section: "Contact",
      complete: [data.personalInfo.fullName, data.personalInfo.email, data.personalInfo.phone, data.personalInfo.location].filter(hasResumeText).length,
      required: 4,
      detail: "Name, email, phone, and location help recruiters contact and filter candidates."
    },
    {
      section: "Professional summary",
      complete: data.summary.trim().split(/\s+/).filter(Boolean).length >= 35 ? 1 : data.summary.trim().length >= 20 ? 0.5 : 0,
      required: 1,
      detail: "Aim for a focused 3-5 line summary with target role, experience, strengths, and value."
    },
    {
      section: "Experience",
      complete: data.experience.length && data.experience.every((item) => item.role && item.company && item.startDate && item.bullets.length) ? 1 : data.experience.length ? 0.5 : 0,
      required: 1,
      detail: "Each role should include company, title, dates, and achievement-focused bullets."
    },
    {
      section: "Education",
      complete: data.education.length ? 1 : 0,
      required: 1,
      detail: "Education is still a common ATS filter even for experienced candidates."
    },
    {
      section: "Skills",
      complete: data.skills.length >= 8 ? 1 : data.skills.length >= 4 ? 0.5 : 0,
      required: 1,
      detail: "Add a balanced set of role-specific tools, systems, and professional skills."
    }
  ];

  return checks.map((check) => {
    const ratio = Math.min(1, check.complete / check.required);
    return {
      section: check.section,
      status: ratio >= 0.9 ? "complete" as const : ratio > 0 ? "partial" as const : "missing" as const,
      detail: check.detail
    };
  });
}

function buildAtsReport(data: ResumeData, jobDescription: string) {
  const resumeText = flattenResumeText(data);
  const keywords = extractKeywords(jobDescription).slice(0, 24);
  const missingKeywords = keywords.filter((keyword) => !resumeText.includes(keyword.toLowerCase())).slice(0, 18);
  const jobMatchPercentage = keywords.length ? Math.round(((keywords.length - missingKeywords.length) / keywords.length) * 100) : 0;
  const bullets = data.experience.flatMap((item) => item.bullets).filter(Boolean);
  const quantifiedBullets = bullets.filter((bullet) => /\b\d+(?:[.,]\d+)?%?\b|[$€£AED]|\b(?:increased|reduced|improved|saved|grew|decreased|delivered|generated)\b/i.test(bullet));
  const weakVerbCounts = new Map<string, number>();
  const weakVerbs = new Set(["assisted", "did", "handled", "helped", "involved", "made", "participated", "responsible", "supported", "tasked", "worked"]);

  for (const bullet of bullets) {
    const firstWord = bullet.trim().match(/[A-Za-z]+/)?.[0]?.toLowerCase();
    if (firstWord && weakVerbs.has(firstWord)) {
      weakVerbCounts.set(firstWord, (weakVerbCounts.get(firstWord) ?? 0) + 1);
    }
    if (/responsible for|worked on|helped with|involved in/i.test(bullet)) {
      const phrase = bullet.match(/responsible for|worked on|helped with|involved in/i)?.[0].toLowerCase() ?? "weak phrase";
      weakVerbCounts.set(phrase, (weakVerbCounts.get(phrase) ?? 0) + 1);
    }
  }

  const repeatedWeakVerbs = [...weakVerbCounts.entries()]
    .filter(([, count]) => count >= 1)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 8)
    .map(([verb, count]) => ({ verb, count }));
  const sectionCompleteness = buildSectionCompleteness(data);
  const formattingRisks = [
    data.personalInfo.photo ? "Profile photos can be ignored or misread by strict ATS systems; keep an ATS-plain template for online applications." : "",
    bullets.some((bullet) => bullet.length > 220) ? "Some bullets are long; split them so scanners and recruiters can read the result quickly." : "",
    data.skills.length > 35 ? "The skills section is very long; prioritize the skills that match the target job." : "",
    data.experience.some((item) => !item.startDate || (!item.current && !item.endDate)) ? "Some experience entries have incomplete dates." : "",
    !data.personalInfo.email || !data.personalInfo.phone ? "Missing email or phone details can reduce recruiter follow-up." : ""
  ].filter(Boolean);
  const completenessScore = Math.round(
    (sectionCompleteness.filter((item) => item.status === "complete").length + sectionCompleteness.filter((item) => item.status === "partial").length * 0.5) /
      sectionCompleteness.length *
      100
  );
  const measurableScore = bullets.length ? Math.round((quantifiedBullets.length / bullets.length) * 100) : 35;
  const formattingScore = Math.max(40, 100 - formattingRisks.length * 15);
  const weakVerbPenalty = Math.min(12, repeatedWeakVerbs.reduce((total, item) => total + item.count, 0) * 2);
  const score = Math.max(
    0,
    Math.min(100, Math.round(jobMatchPercentage * 0.45 + completenessScore * 0.25 + measurableScore * 0.15 + formattingScore * 0.15 - weakVerbPenalty))
  );

  return {
    score,
    findings: {
      strengths: [
        completenessScore >= 75 ? "Core resume sections are mostly complete." : "The resume has an editable structure ready for improvement.",
        jobMatchPercentage >= 65 ? "Several important job-description keywords already appear in the resume." : "The report identifies clear keyword gaps to target."
      ],
      gaps: [
        missingKeywords.length ? `Missing ${missingKeywords.length} job-description keyword${missingKeywords.length === 1 ? "" : "s"}.` : "",
        quantifiedBullets.length < Math.ceil(Math.max(1, bullets.length) / 2) ? "Not enough bullets show measurable impact." : "",
        repeatedWeakVerbs.length ? "Some bullets start with weak or repeated wording." : "",
        formattingRisks.length ? "Potential ATS formatting risks need review." : ""
      ].filter(Boolean),
      suggestions: [
        missingKeywords.length ? `Add truthful evidence for: ${missingKeywords.slice(0, 6).join(", ")}.` : "Keep the keyword alignment focused and natural.",
        "Rewrite weak bullets with a strong action verb, task, tool, and result.",
        "Add numbers for volume, speed, accuracy, cost, revenue, team size, or time saved where you can verify them.",
        formattingRisks.length ? "Use the one-page ATS plain template for high-volume online applications." : "Keep formatting simple for ATS uploads."
      ],
      keywords,
      missingKeywords,
      repeatedWeakVerbs,
      sectionCompleteness,
      measurableImpact: {
        count: quantifiedBullets.length,
        totalBullets: bullets.length,
        examples: quantifiedBullets.slice(0, 3)
      },
      formattingRisks,
      jobMatchPercentage
    }
  };
}

export async function analyzeAts(data: ResumeData, jobDescription: string, userId?: string | null) {
  const baseline = buildAtsReport(data, jobDescription);
  const raw = await completeAi(
    userId,
    [
      {
        role: "system",
        content:
          "You are an ATS resume analyst. Return JSON with integer score 0-100 and findings containing strengths, gaps, suggestions, and keywords arrays. Keep feedback concise, truthful, and based only on the supplied resume and job description."
      },
      {
        role: "user",
        content: JSON.stringify({
          resume: data,
          jobDescription,
          deterministicMetrics: {
            missingKeywords: baseline.findings.missingKeywords,
            repeatedWeakVerbs: baseline.findings.repeatedWeakVerbs,
            sectionCompleteness: baseline.findings.sectionCompleteness,
            measurableImpact: baseline.findings.measurableImpact,
            formattingRisks: baseline.findings.formattingRisks,
            jobMatchPercentage: baseline.findings.jobMatchPercentage
          }
        })
      }
    ],
    { json: true }
  );

  if (!raw) return baseline;

  const parsed = z
    .object({
      score: z.number().int().min(0).max(100),
      findings: atsFindingsSchema
    })
    .parse(parseJsonObject(raw));

  return {
    score: parsed.score,
    findings: {
      ...baseline.findings,
      ...parsed.findings,
      missingKeywords: baseline.findings.missingKeywords,
      repeatedWeakVerbs: baseline.findings.repeatedWeakVerbs,
      sectionCompleteness: baseline.findings.sectionCompleteness,
      measurableImpact: baseline.findings.measurableImpact,
      formattingRisks: baseline.findings.formattingRisks,
      jobMatchPercentage: baseline.findings.jobMatchPercentage
    }
  };
}

export async function analyzeResumeQuality(data: ResumeData, userId?: string | null) {
  const raw = await completeAi(
    userId,
    [
      {
        role: "system",
        content:
          "Analyze this resume for overall quality without a job description. Return JSON with integer score 0-100 and findings containing strengths, gaps, and suggestions arrays. Focus on clarity, measurable impact, completeness, ATS readability, and actionable improvements."
      },
      {
        role: "user",
        content: JSON.stringify({ resume: data })
      }
    ],
    { json: true }
  );

  if (!raw) {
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

  return z
    .object({
      score: z.number().int().min(0).max(100),
      findings: atsFindingsSchema
    })
    .parse(JSON.parse(raw));
}

export async function generateCoverLetter(
  input: {
    data: ResumeData;
    jobTitle: string;
    company: string;
    jobDescription?: string;
  },
  userId?: string | null
) {
  const raw = await completeAi(userId, [
    {
      role: "system",
      content:
        "Write a concise, professional cover letter under 350 words. Do not invent employers or credentials."
    },
    {
      role: "user",
      content: JSON.stringify(input)
    }
  ]);

  if (!raw) {
    return `Dear Hiring Team,\n\nI am excited to apply for the ${input.jobTitle} role at ${input.company}. My background aligns well with the needs of the position, and I would welcome the opportunity to contribute measurable results.\n\nSincerely,\n${input.data.personalInfo.fullName || "Candidate"}`;
  }

  return raw;
}

export async function generateInterviewPrep(
  input: {
    data: ResumeData;
    jobDescription?: string;
  },
  userId?: string | null
) {
  const raw = await completeAi(
    userId,
    [
      {
        role: "system",
        content:
          "Generate likely interview questions from a resume and optional job description. Return JSON with questions array, each item containing question, focus, and answerHint. Keep answer hints truthful and based only on supplied facts."
      },
      {
        role: "user",
        content: JSON.stringify(input)
      }
    ],
    { json: true }
  );

  if (!raw) {
    const role = input.data.personalInfo.headline || "this role";
    return {
      questions: [
        {
          question: `Tell me about your experience that is most relevant to ${role}.`,
          focus: "Role fit",
          answerHint: "Connect your summary, strongest skills, and one recent work example."
        },
        {
          question: "Which achievement from your resume are you most proud of?",
          focus: "Impact",
          answerHint: "Choose a bullet with measurable results, then explain the problem, action, and result."
        },
        {
          question: "How do your skills match the requirements in this job description?",
          focus: "Job alignment",
          answerHint: "Name the overlapping tools, responsibilities, and keywords from the resume and job post."
        },
        {
          question: "Describe a time you handled a difficult deadline or priority change.",
          focus: "Adaptability",
          answerHint: "Use a concise situation, task, action, result structure."
        },
        {
          question: "What would you like to improve or learn in your next role?",
          focus: "Growth",
          answerHint: "Pick a growth area that supports the target role without undermining core qualifications."
        }
      ]
    };
  }

  return interviewPrepSchema.parse(JSON.parse(raw));
}

export async function rewriteResumeSection(
  input: {
    text: string;
    targetRole?: string;
    tone?: RewriteTone;
    section?: "summary" | "experience" | "skills" | "education" | "projects" | "certifications" | "other";
  },
  userId?: string | null
) {
  const raw = await completeAi(userId, [
    {
      role: "system",
      content:
        "Rewrite only the supplied resume section. Keep it truthful, ATS-friendly, and appropriate for the requested tone. Preserve facts and do not add employers, dates, credentials, or metrics that were not supplied."
    },
    {
      role: "user",
      content: JSON.stringify(input)
    }
  ]);

  if (!raw) {
    return improveTextFallback(input.text, input.tone);
  }

  return raw;
}

export async function rewriteStructuredSection(
  input: {
    text: string;
    targetRole?: string;
    tone?: RewriteTone;
    section?: "summary" | "experience" | "skills" | "education" | "projects" | "certifications" | "other";
  },
  userId?: string | null
) {
  const raw = await completeAi(
    userId,
    [
      {
        role: "system",
        content:
          "Return JSON with text and suggestions. Rewrite only the supplied resume section. Preserve facts. Suggestions should be short notes about what changed or what is still missing."
      },
      { role: "user", content: JSON.stringify(input) }
    ],
    { json: true }
  );

  if (!raw) {
    return {
      text: improveTextFallback(input.text, input.tone),
      suggestions: ["Add measurable impact where you can verify the result.", "Mirror the target role language without inventing facts."]
    };
  }

  return rewriteSectionSchema.parse(JSON.parse(raw));
}

export async function suggestAtsKeywords(
  input: {
    data?: ResumeData;
    jobDescription: string;
  },
  userId?: string | null
) {
  const raw = await completeAi(
    userId,
    [
      {
        role: "system",
        content:
          "Extract ATS keywords from the job description, compare them with the resume when provided, and return JSON with keywords, missingKeywords, and suggestedSkills arrays. Do not include filler terms."
      },
      { role: "user", content: JSON.stringify(input) }
    ],
    { json: true }
  );

  const keywords = extractKeywords(input.jobDescription).slice(0, 24);
  if (!raw) {
    const resumeText = JSON.stringify(input.data ?? {}).toLowerCase();
    const missingKeywords = keywords.filter((keyword) => !resumeText.includes(keyword.toLowerCase())).slice(0, 15);
    return {
      keywords,
      missingKeywords,
      suggestedSkills: missingKeywords.slice(0, 10)
    };
  }

  return keywordSuggestionSchema.parse(JSON.parse(raw));
}

export async function generateExperienceBullets(
  input: {
    role: string;
    company?: string;
    achievements?: string;
    metrics?: string;
    targetRole?: string;
    tone?: RewriteTone;
  },
  userId?: string | null
) {
  const raw = await completeAi(
    userId,
    [
      {
        role: "system",
        content:
          "Generate 3-5 truthful resume bullets from the supplied facts. Use strong action verbs, include supplied metrics, and never invent numbers, tools, dates, or responsibilities."
      },
      { role: "user", content: JSON.stringify(input) }
    ],
    { json: true }
  ).catch(() => null);

  if (!raw) {
    const role = input.role || "the role";
    const company = input.company ? ` at ${input.company}` : "";
    const metric = input.metrics ? `, contributing to ${input.metrics}` : "";
    const achievement = input.achievements?.trim() || "day-to-day team priorities";
    return {
      bullets: [
        `Delivered ${achievement}${company}${metric}.`,
        `Coordinated ${role} responsibilities with a focus on quality, timelines, and stakeholder communication.`,
        `Improved execution by documenting work, tracking progress, and escalating blockers early.`
      ]
    };
  }

  try {
    return bulletGeneratorSchema.parse(parseJsonObject(raw));
  } catch {
    const role = input.role || "the role";
    const company = input.company ? ` at ${input.company}` : "";
    const metric = input.metrics ? `, contributing to ${input.metrics}` : "";
    const achievement = input.achievements?.trim() || "assigned responsibilities";
    return {
      bullets: [
        `Delivered ${achievement}${company}${metric}.`,
        `Managed ${role} tasks with attention to quality, deadlines, and stakeholder needs.`,
        `Supported continuous improvement by tracking progress, documenting work, and resolving blockers.`
      ]
    };
  }
}

export async function translateResume(
  input: {
    data: ResumeData;
    locale: string;
    tone?: RewriteTone;
  },
  userId?: string | null
) {
  const raw = await completeAi(
    userId,
    [
      {
        role: "system",
        content:
          "Translate and localize resume text for the requested locale. Preserve all names, employers, dates, links, and structure. Return JSON with data matching the resume shape."
      },
      { role: "user", content: JSON.stringify(input) }
    ],
    { json: true }
  );

  if (!raw) return input.data;

  return withIds(translationSchema.parse(JSON.parse(raw)).data);
}

export async function recommendResumeTemplate(
  input: {
    data: ResumeData;
    profession?: string;
  },
  userId?: string | null
) {
  const raw = await completeAi(
    userId,
    [
      {
        role: "system",
        content:
          "Recommend the best resume layout for this candidate and profession. Return JSON with layout, rationale, and alternatives."
      },
      { role: "user", content: JSON.stringify(input) }
    ],
    { json: true }
  );

  if (!raw) {
    const text = `${input.profession ?? ""} ${input.data.personalInfo.headline ?? ""}`.toLowerCase();
    const layout = text.includes("fresher") || input.data.experience.length === 0
      ? "docx-fresher"
      : text.includes("executive") || text.includes("director") || text.includes("manager")
        ? "executive"
        : text.includes("engineer") || text.includes("developer") || text.includes("technical")
          ? "compact"
          : "modern";
    return {
      layout,
      rationale: "Recommended from the profession, seniority, and amount of resume content.",
      alternatives: ["modern", "classic", "corporate"]
    };
  }

  return templateRecommendationSchema.parse(JSON.parse(raw));
}

function improveTextFallback(text: string, tone: RewriteTone = "professional") {
  const trimmed = text.trim().replace(/\s+/g, " ");
  if (tone === "concise") return trimmed.length > 260 ? `${trimmed.slice(0, 257).trim()}...` : trimmed;
  if (tone === "fresher") return `${trimmed} Eager to learn, contribute, and build practical experience in a professional environment.`;
  if (tone === "executive") return `${trimmed} Known for aligning teams, priorities, and measurable business outcomes.`;
  if (tone === "technical") return `${trimmed} Emphasizes practical execution, tools, systems, and measurable delivery.`;
  return trimmed;
}

function extractKeywords(text: string) {
  const stopWords = new Set([
    "and",
    "the",
    "with",
    "for",
    "from",
    "that",
    "this",
    "you",
    "our",
    "will",
    "are",
    "have",
    "has",
    "into",
    "your",
    "their",
    "about",
    "within",
    "role",
    "team",
    "work"
  ]);
  const counts = new Map<string, number>();
  for (const match of text.matchAll(/[A-Za-z][A-Za-z+#.-]{2,}/g)) {
    const word = match[0].toLowerCase();
    if (stopWords.has(word) || word.length < 3) continue;
    counts.set(word, (counts.get(word) ?? 0) + 1);
  }

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([word]) => word.replace(/\b\w/g, (letter) => letter.toUpperCase()));
}
