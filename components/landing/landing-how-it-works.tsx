import Link from "next/link";
import { ArrowRight, Download, EyeOff, FileText, KeyRound, LayoutTemplate, PencilLine, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

const steps = [
  {
    number: "01",
    title: "Choose your starting point",
    description: "Start from scratch, load a sample, use AI, or select a template that matches your career.",
    icon: LayoutTemplate
  },
  {
    number: "02",
    title: "Add your experience",
    description: "Fill in guided sections for your profile, work history, education, skills, and projects.",
    icon: PencilLine
  },
  {
    number: "03",
    title: "Review and download",
    description: "Check the live preview, refine your resume, and export a ready-to-send PDF.",
    icon: Download
  }
];

export function LandingHowItWorks() {
  return (
    <section className="border-b bg-slate-950 py-20 text-white sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[0.75fr_1.25fr] lg:items-start">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-300">A smoother resume process</p>
            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-5xl">From blank page to finished resume in three steps</h2>
            <p className="mt-5 text-lg leading-8 text-slate-300">
              Each builder step has its own URL, so you can move quickly, return to the exact section you need, and keep the process organized.
            </p>
            <Button asChild size="lg" className="mt-8 rounded-full bg-white text-slate-950 hover:bg-slate-200">
              <Link href="/builder">
                Start Building <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div className="grid gap-4">
            {steps.map(({ number, title, description, icon: Icon }) => (
              <article key={number} className="grid gap-4 rounded-2xl border border-white/10 bg-white/5 p-5 sm:grid-cols-[64px_1fr_auto] sm:items-center sm:p-6">
                <span className="text-2xl font-bold text-emerald-300">{number}</span>
                <div>
                  <h3 className="text-xl font-semibold">{title}</h3>
                  <p className="mt-2 leading-7 text-slate-300">{description}</p>
                </div>
                <span className="hidden rounded-xl bg-white/10 p-3 text-emerald-300 sm:inline-flex">
                  <Icon className="h-5 w-5" />
                </span>
              </article>
            ))}
          </div>
        </div>

        <div className="mt-14 grid gap-4 rounded-2xl border border-white/10 bg-white/5 p-5 sm:grid-cols-3 sm:p-6">
          {["Live resume preview", "Reusable saved resumes", "Sample CV outputs included"].map((item) => (
            <p key={item} className="flex items-center gap-2 text-sm text-slate-200">
              <FileText className="h-4 w-4 text-emerald-300" />
              {item}
            </p>
          ))}
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <article className="rounded-lg border border-white/10 bg-white/5 p-4">
            <ShieldCheck className="h-5 w-5 text-emerald-300" />
            <h3 className="mt-3 font-semibold">Private by default</h3>
            <p className="mt-2 text-sm leading-6 text-slate-300">Saved resumes stay inside your account. Public CV links use a separate snapshot that you can unpublish.</p>
          </article>
          <article className="rounded-lg border border-white/10 bg-white/5 p-4">
            <EyeOff className="h-5 w-5 text-emerald-300" />
            <h3 className="mt-3 font-semibold">Control shared fields</h3>
            <p className="mt-2 text-sm leading-6 text-slate-300">Before publishing, choose whether phone, email, location, references, passport details, or signature are visible.</p>
          </article>
          <article className="rounded-lg border border-white/10 bg-white/5 p-4">
            <KeyRound className="h-5 w-5 text-emerald-300" />
            <h3 className="mt-3 font-semibold">AI key transparency</h3>
            <p className="mt-2 text-sm leading-6 text-slate-300">You can use the system AI settings or bring your own encrypted provider key from your dashboard.</p>
          </article>
        </div>
      </div>
    </section>
  );
}
