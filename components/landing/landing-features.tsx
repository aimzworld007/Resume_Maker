import { BarChart3, Download, FileSignature, LayoutTemplate, Palette, Sparkles } from "lucide-react";

const features = [
  {
    title: "AI writing support",
    description: "Generate a strong first draft, improve weak sections, and keep your resume focused on the role.",
    icon: Sparkles
  },
  {
    title: "ATS resume checks",
    description: "Review your resume for missing details and common issues before you submit an application.",
    icon: BarChart3
  },
  {
    title: "Flexible templates",
    description: "Switch between modern, classic, executive, compact, and one-page layouts without rewriting content.",
    icon: LayoutTemplate
  },
  {
    title: "Personal styling",
    description: "Adjust colors, fonts, headings, profile photos, and signatures to fit your professional identity.",
    icon: Palette
  },
  {
    title: "Cover letter tools",
    description: "Create a matching cover letter using the experience and skills already in your resume.",
    icon: FileSignature
  },
  {
    title: "PDF export",
    description: "Preview the final document while you work, then download a polished PDF when it is ready.",
    icon: Download
  }
];

export function LandingFeatures() {
  return (
    <section className="border-b py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Everything in one workflow</p>
          <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-5xl">Spend less time formatting and more time applying</h2>
          <p className="mt-4 text-lg leading-8 text-muted-foreground">
            The builder keeps your content, design, review tools, and export together so each update is quick.
          </p>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {features.map(({ title, description, icon: Icon }) => (
            <article key={title} className="group rounded-2xl border bg-card p-6 transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg">
              <span className="inline-flex rounded-xl bg-primary/10 p-3 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-5 text-xl font-semibold">{title}</h3>
              <p className="mt-2 leading-7 text-muted-foreground">{description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
