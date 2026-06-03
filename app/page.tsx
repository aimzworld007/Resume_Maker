import Link from "next/link";
import { ArrowRight, FileCheck2, ShieldCheck, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteHeader } from "@/components/site-header";
import { ResumePreview } from "@/components/resume-preview";
import { donateUrl } from "@/lib/donate";
import { emptyResumeData } from "@/types/resume";

const sample = {
  ...emptyResumeData,
  personalInfo: {
    fullName: "Maya Chen",
    headline: "Senior Product Designer",
    email: "maya@example.com",
    phone: "+1 555 0199",
    location: "San Francisco, CA"
  },
  summary:
    "Product designer with 8 years of experience creating accessible SaaS workflows, design systems, and high-converting onboarding experiences.",
  experience: [
    {
      id: "1",
      company: "Northstar Labs",
      role: "Senior Product Designer",
      startDate: "2021",
      endDate: "Present",
      bullets: [
        "Led redesign of onboarding that improved activation by 24%.",
        "Built component patterns adopted by 7 product teams."
      ]
    }
  ],
  education: [{ id: "1", school: "RISD", degree: "BFA Graphic Design" }],
  skills: ["Product Strategy", "Figma", "Design Systems", "Research"]
};

export default function HomePage() {
  return (
    <div>
      <SiteHeader />
      <main>
        <section className="border-b bg-secondary/35">
          <div className="mx-auto grid min-h-[calc(100vh-64px)] max-w-7xl items-center gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
            <div>
              <p className="mb-4 inline-flex items-center gap-2 rounded-full border bg-background px-3 py-1 text-sm text-muted-foreground">
                <Sparkles className="h-4 w-4 text-primary" />
                AI-assisted resumes, cover letters, and ATS checks
              </p>
              <h1 className="max-w-3xl text-4xl font-bold tracking-normal sm:text-6xl">
                AI Resume Builder
              </h1>
              <p className="mt-5 max-w-2xl text-lg leading-8 text-muted-foreground">
                Create polished resumes as a guest, save versions when logged in, and use open-source resume tools with optional community support.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild size="lg">
                  <Link href="/builder">
                    Build Resume <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <a href={donateUrl} target="_blank" rel="noreferrer">Buy Me a Coffee</a>
                </Button>
              </div>
              <div className="mt-8 grid gap-3 text-sm text-muted-foreground sm:grid-cols-3">
                <span className="flex items-center gap-2"><FileCheck2 className="h-4 w-4 text-primary" /> PDF export</span>
                <span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-primary" /> Protected dashboard</span>
                <span className="flex items-center gap-2"><Sparkles className="h-4 w-4 text-primary" /> OpenAI workflows</span>
              </div>
            </div>
            <div className="w-full">
              <ResumePreview data={sample} />
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
