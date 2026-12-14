import { BarChart3, Download, LayoutTemplate, Sparkles } from "lucide-react";

const features = [
  { title: "AI writing", description: "Stronger words, faster.", icon: Sparkles },
  { title: "ATS check", description: "Catch issues before applying.", icon: BarChart3 },
  { title: "Templates", description: "Political, UAE, executive & more.", icon: LayoutTemplate },
  { title: "PDF export", description: "Clean, ready to send.", icon: Download }
];

export function LandingFeatures() {
  return (
    <section className="border-b py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="text-center text-3xl font-bold tracking-tight">Everything you need</h2>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map(({ title, description, icon: Icon }) => (
            <article key={title} className="rounded-2xl border bg-card p-5">
              <span className="inline-flex rounded-xl bg-primary/10 p-2.5 text-primary">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-semibold">{title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
