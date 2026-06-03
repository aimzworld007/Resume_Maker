import { ResumeData } from "@/types/resume";

function cleanPart(value?: string | null) {
  return value?.trim().replace(/\s+/g, " ") || "";
}

export function buildResumeTitle(data?: ResumeData | null) {
  const name = cleanPart(data?.personalInfo.fullName);
  const role = cleanPart(data?.personalInfo.headline);

  if (name && role) return `${name} - ${role}`;
  if (name) return `${name} Resume`;
  if (role) return `${role} Resume`;
  return "Untitled Resume";
}

export function buildResumePdfFilename(data?: ResumeData | null) {
  const name = cleanPart(data?.personalInfo.fullName) || "Candidate";
  const role = cleanPart(data?.personalInfo.headline) || "Resume";
  const filename = `${name}_${role}`
    .replace(/[/\\?%*:|"<>]/g, "")
    .replace(/\s+/g, "_")
    .replace(/_+/g, "_")
    .slice(0, 120);

  return `${filename || "resume"}.pdf`;
}
