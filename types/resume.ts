export type ResumeData = {
  /** Title typed by the user; when set it replaces the auto-generated title. */
  customTitle?: string;
  personalInfo: {
    fullName: string;
    headline?: string;
    email: string;
    phone?: string;
    location?: string;
    website?: string;
    linkedin?: string;
    github?: string;
    country?: string;
    socialLinks?: Array<{ id: string; type: string; url: string }>;
    photo?: string;
  };
  customization?: {
    accentColor?: string;
    textColor?: string;
    headingColor?: string;
    fontFamily:
      | "sans"
      | "serif"
      | "mono"
      | "inter"
      | "georgia"
      | "garamond"
      | "verdana"
      | "tahoma"
      | "trebuchet"
      | "courier";
    fontWeight: "regular" | "medium" | "bold";
    signatureText?: string;
    signatureImage?: string;
    signatureFont: "script" | "handwriting" | "classic" | "clean";
    signatureSize: "small" | "medium" | "large";
  };
  personalDetails?: {
    nationality?: string;
    dateOfBirth?: string;
    visaStatus?: string;
    drivingLicense?: string;
    passportNo?: string;
    emiratesId?: string;
  };
  politicalProfile?: {
    fathersName?: string;
    mothersName?: string;
    district?: string;
    upazila?: string;
    union?: string;
    postOffice?: string;
    village?: string;
    presentAddress?: string;
    partyOrOrganisation?: string;
    applyingPosition?: string;
    applyingPositionCustom?: string;
    constituency?: string;
    currentPosition?: string;
    personalStatement?: string;
    activities: Array<{
      id: string;
      title: string;
      organisation?: string;
      period?: string;
      description?: string;
    }>;
  };
  summary: string;
  experience: Array<{
    id: string;
    company: string;
    role: string;
    location?: string;
    startDate: string;
    endDate?: string;
    current?: boolean;
    bullets: string[];
  }>;
  education: Array<{
    id: string;
    school: string;
    degree: string;
    location?: string;
    startDate?: string;
    endDate?: string;
    result?: string;
    resultTotal?: string;
    showResult?: boolean;
  }>;
  skills: string[];
  hobbies: string[];
  projects: Array<{
    id: string;
    name: string;
    url?: string;
    description: string;
    highlights: string[];
  }>;
  certifications: Array<{
    id: string;
    name: string;
    issuer: string;
    issuedAt?: string;
  }>;
  languages: Array<{
    id: string;
    name: string;
    proficiency: string;
  }>;
  references: Array<{
    id: string;
    name: string;
    relation: string;
    contact: string;
  }>;
  customSections: Array<{
    id: string;
    title: string;
    fields: Array<{
      id: string;
      label: string;
      value: string;
    }>;
  }>;
};

export const resumeLayoutValues = [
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
  "3d-template",
  "premium-baxter",
  "premium-taylor-mono",
  "premium-taylor-teal",
  "political",
  "ncp-political"
] as const;

export type ResumeLayout = (typeof resumeLayoutValues)[number];

export type TemplateSummary = {
  id: string;
  slug: string;
  name: string;
  description: string;
  tier: "FREE" | "PREMIUM";
  previewUrl?: string | null;
};

export const emptyResumeData: ResumeData = {
  personalInfo: {
    fullName: "",
    email: ""
  },
  customization: {
    accentColor: "#0f766e",
    textColor: "#111827",
    headingColor: "#334155",
    fontFamily: "sans",
    fontWeight: "regular",
    signatureFont: "script",
    signatureSize: "small"
  },
  personalDetails: {},
  politicalProfile: { activities: [] },
  summary: "",
  experience: [],
  education: [],
  skills: [],
  hobbies: [],
  projects: [],
  certifications: [],
  languages: [],
  references: [],
  customSections: []
};
