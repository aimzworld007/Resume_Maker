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
    default:
      return "modern";
  }
}
