import type { TemplateSummary } from "@/types/resume";

export const defaultTemplates = [
  ["ncp-political-resume", "NCP Diaspora Political — Minimal Version", "Simple, minimal political CV for NCP diaspora leaders, candidates, and organisers.", "FREE"],
  ["political-resume", "NCP Diaspora Political — Standard Version", "Standard political CV for NCP diaspora candidates and public leaders: public service, campaign leadership, and community impact.", "FREE"],
  ["modern", "Modern", "Clean single-column layout with strong headings.", "FREE"],
  ["classic", "Classic", "Traditional resume for conservative industries.", "FREE"],
  ["compact", "Compact", "Dense layout for experienced professionals.", "FREE"],
  ["corporate", "Corporate", "Two-column professional layout with a dark sidebar.", "FREE"],
  ["executive", "Executive", "Polished layout for leadership roles.", "FREE"],
  ["uae-gulf-cv", "UAE CV", "CV with visa, license, nationality, languages, and polished hiring details.", "FREE"],
  ["minimalist-resume-template", "Minimalist Resume Template", "A4 one-page minimalist DOCX-inspired layout.", "FREE"],
  ["professional-cv-template", "Professional CV Template", "A4 one-page professional CV layout.", "FREE"],
  ["3d-template", "3D Template", "A4 one-page 3D ribbon CV inspired by the supplied reference.", "FREE"],
  ["premium-taylor-teal", "Premium Taylor Teal", "Teal bordered premium CV with pale sidebar, section dividers, skills, language, and hobbies.", "PREMIUM"]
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
