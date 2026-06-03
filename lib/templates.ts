import type { TemplateSummary } from "@/types/resume";

export const defaultTemplates = [
  ["modern", "Modern", "Clean single-column layout with strong headings.", "FREE"],
  ["classic", "Classic", "Traditional resume for conservative industries.", "FREE"],
  ["compact", "Compact", "Dense layout for experienced professionals.", "FREE"],
  ["corporate", "Corporate", "Two-column professional layout with a dark sidebar.", "FREE"],
  ["executive-profile", "Executive Profile", "Professional UAE document-controller style CV.", "FREE"],
  ["technical", "Technical", "Skills-forward engineering template.", "FREE"],
  ["executive", "Executive", "Polished layout for leadership roles.", "FREE"],
  ["creative", "Creative", "Friendly profile-forward resume.", "FREE"],
  ["academic", "Academic", "Education and publications friendly.", "FREE"],
  ["minimal", "Minimal", "Quiet, whitespace-heavy design.", "FREE"],
  ["atlas", "Atlas", "Open consulting-style layout.", "FREE"],
  ["nova", "Nova", "Open product and tech resume.", "FREE"],
  ["apex", "Apex", "Open executive positioning layout.", "FREE"],
  ["studio", "Studio", "Open creative professional layout.", "FREE"]
] as const;

export const defaultTemplateSummaries: TemplateSummary[] = defaultTemplates.map(
  ([slug, name, description, tier]) => ({
    id: slug,
    slug,
    name,
    description,
    tier
  })
);
