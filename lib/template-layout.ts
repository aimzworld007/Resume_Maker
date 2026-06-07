import { ResumeLayout } from "@/types/resume";

export function getLayoutForTemplate(slug?: string | null): ResumeLayout {
  switch (slug) {
    case "classic":
    case "academic":
      return "classic";
    case "compact":
    case "technical":
      return "compact";
    case "corporate":
    case "atlas":
    case "premium-atlas":
      return "corporate";
    case "executive":
    case "executive-profile":
    case "apex":
    case "premium-apex":
      return "executive";
    case "minimalist-resume-template":
      return "docx-minimalist";
    case "executive-resume":
      return "docx-executive";
    case "professional-cv-template":
      return "docx-professional";
    case "elon-musk-resume":
      return "docx-elon";
    case "freshers-resume-template":
      return "docx-fresher";
    case "modern-resume-template":
      return "docx-modern";
    case "pro-resume-template":
      return "docx-pro";
    case "3d-template":
      return "3d-template";
    case "premium-baxter-timeline":
      return "premium-baxter";
    case "premium-taylor-mono":
      return "premium-taylor-mono";
    case "premium-taylor-teal":
      return "premium-taylor-teal";
    default:
      return "modern";
  }
}
