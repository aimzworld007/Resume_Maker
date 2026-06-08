import type { TemplateSummary } from "@/types/resume";

export const defaultTemplates = [
  ["modern", "Modern", "Clean single-column layout with strong headings.", "FREE"],
  ["classic", "Classic", "Traditional resume for conservative industries.", "FREE"],
  ["compact", "Compact", "Dense layout for experienced professionals.", "FREE"],
  ["corporate", "Corporate", "Two-column professional layout with a dark sidebar.", "FREE"],
  ["uae-gulf-cv", "UAE/Gulf CV", "Formal Gulf-market CV with personal details, photo support, declaration, and clean recruiter scanning.", "FREE"],
  ["student-fresher-cv", "Fresher / Student CV", "One-page student-friendly CV emphasizing education, projects, skills, internships, and certifications.", "FREE"],
  ["it-software-cv", "IT / Software CV", "Skills-forward software CV for developers, IT support, engineers, and technical specialists.", "FREE"],
  ["driver-logistics-cv", "Driver / Logistics CV", "Practical logistics CV for drivers, warehouse, delivery, fleet, and operations roles.", "FREE"],
  ["hospitality-cv", "Hospitality CV", "Service-focused CV for hotel, restaurant, retail, guest relations, and customer-facing roles.", "FREE"],
  ["nurse-healthcare-cv", "Nurse / Healthcare CV", "Clinical CV for nurses, caregivers, medical assistants, and healthcare support professionals.", "FREE"],
  ["board-executive-cv", "Executive CV", "Polished leadership CV for managers, directors, founders, and senior professionals.", "FREE"],
  ["ats-plain-one-page", "One-Page ATS Plain", "Minimal one-page ATS format built for online job portals and keyword parsing.", "FREE"],
  ["executive-profile", "Executive Profile", "Professional UAE document-controller style CV.", "FREE"],
  ["technical", "Technical", "Skills-forward engineering template.", "FREE"],
  ["executive", "Executive", "Polished layout for leadership roles.", "FREE"],
  ["creative", "Creative", "Friendly profile-forward resume.", "FREE"],
  ["academic", "Academic", "Education and publications friendly.", "FREE"],
  ["minimal", "Minimal", "Quiet, whitespace-heavy design.", "FREE"],
  ["atlas", "Atlas", "Open consulting-style layout.", "FREE"],
  ["nova", "Nova", "Open product and tech resume.", "FREE"],
  ["apex", "Apex", "Open executive positioning layout.", "FREE"],
  ["studio", "Studio", "Open creative professional layout.", "FREE"],
  ["minimalist-resume-template", "Minimalist Resume Template", "A4 one-page minimalist DOCX-inspired layout.", "FREE"],
  ["executive-resume", "Executive Resume", "A4 one-page executive DOCX-inspired layout.", "FREE"],
  ["professional-cv-template", "Professional CV Template", "A4 one-page professional CV layout.", "FREE"],
  ["elon-musk-resume", "Elon Musk Resume", "A4 one-page bold achievement-focused layout.", "FREE"],
  ["freshers-resume-template", "Freshers Resume Template", "A4 one-page fresher-friendly layout.", "FREE"],
  ["modern-resume-template", "Modern Resume Template", "A4 one-page modern DOCX-inspired layout.", "FREE"],
  ["pro-resume-template", "Pro Resume Template", "A4 one-page pro software resume layout.", "FREE"],
  ["3d-template", "3D Template", "A4 one-page 3D ribbon CV inspired by the supplied reference.", "FREE"],
  ["premium-baxter-timeline", "Premium Baxter Timeline", "Yellow and charcoal two-column premium CV with a vertical timeline spine.", "PREMIUM"],
  ["premium-taylor-mono", "Premium Taylor Mono", "Black and white premium CV with circular portrait, sidebar arc, skills, languages, and hobbies.", "PREMIUM"],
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
