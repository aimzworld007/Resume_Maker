import { ResumeLayout } from "@/types/resume";

export function getLayoutForTemplate(slug?: string | null): ResumeLayout {
  switch (slug) {
    case "classic":
    case "academic":
    case "nurse-healthcare-cv":
      return "classic";
    case "compact":
    case "technical":
    case "it-software-cv":
      return "compact";
    case "corporate":
    case "atlas":
    case "premium-atlas":
    case "driver-logistics-cv":
    case "hospitality-cv":
      return "corporate";
    case "executive":
    case "executive-profile":
    case "apex":
    case "premium-apex":
    case "board-executive-cv":
      return "executive";
    case "uae-gulf-cv":
      return "uae-gulf";
    case "minimalist-resume-template":
    case "ats-plain-one-page":
      return "docx-minimalist";
    case "executive-resume":
      return "docx-executive";
    case "professional-cv-template":
      return "docx-professional";
    case "elon-musk-resume":
      return "docx-elon";
    case "freshers-resume-template":
    case "student-fresher-cv":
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
    case "ncp-political":
    case "ncp-political-resume":
      return "ncp-political";
    case "political":
    case "political-resume":
      return "political";
    default:
      return "modern";
  }
}
