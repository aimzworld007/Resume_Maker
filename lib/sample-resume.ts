import { emptyResumeData, type ResumeData } from "@/types/resume";

export const johnDoeResumeData: ResumeData = {
  ...emptyResumeData,
  personalInfo: {
    fullName: "John Doe",
    headline: "Product Operations Manager",
    email: "john.doe@example.com",
    phone: "+1 555 014 2288",
    location: "Austin, TX",
    website: "https://johndoe.example.com",
    linkedin: "https://linkedin.com/in/johndoe"
  },
  customization: {
    accentColor: "#0f766e",
    textColor: "#111827",
    headingColor: "#334155",
    fontFamily: "sans",
    fontWeight: "regular",
    signatureText: "John Doe",
    signatureFont: "script",
    signatureSize: "small"
  },
  personalDetails: {
    nationality: "American",
    drivingLicense: "Valid driver's license"
  },
  summary:
    "Product operations manager with 7 years of experience improving customer journeys, coordinating cross-functional launches, and building efficient processes for growing technology teams.",
  experience: [
    {
      id: "exp-1",
      role: "Senior Product Operations Manager",
      company: "Northstar Labs",
      location: "Austin, TX",
      startDate: "Mar 2022",
      endDate: "Present",
      current: true,
      bullets: [
        "Led launch operations for three product lines used by more than 120,000 customers.",
        "Reduced support response time by 35% through workflow automation and clearer ownership.",
        "Built reporting dashboards that helped leadership prioritize roadmap investments."
      ]
    },
    {
      id: "exp-2",
      role: "Operations Specialist",
      company: "BrightPath Software",
      location: "Denver, CO",
      startDate: "Jun 2019",
      endDate: "Feb 2022",
      bullets: [
        "Coordinated product, sales, and support teams during major customer rollouts.",
        "Documented repeatable processes that shortened onboarding time by 25%."
      ]
    }
  ],
  education: [
    {
      id: "edu-1",
      degree: "B.B.A. in Business Administration",
      school: "University of Colorado",
      endDate: "2019"
    }
  ],
  skills: ["Product Operations", "Process Improvement", "Cross-functional Leadership", "Analytics", "Customer Experience", "Project Management"],
  certifications: [
    {
      id: "cert-1",
      name: "Certified Scrum Product Owner",
      issuer: "Scrum Alliance",
      issuedAt: "2023"
    }
  ],
  projects: [
    {
      id: "project-1",
      name: "Customer Onboarding Redesign",
      description: "Redesigned the onboarding workflow and success metrics for a self-service product.",
      highlights: ["Improved activation by 18%"]
    }
  ],
  languages: [
    { id: "lang-1", name: "English", proficiency: "Native" },
    { id: "lang-2", name: "Spanish", proficiency: "Conversational" }
  ],
  references: [],
  customSections: []
};
