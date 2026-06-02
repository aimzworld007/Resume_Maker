import { ResumeData, ResumeLayout } from "@/types/resume";
import { cn } from "@/lib/utils";

function ContactLine({ data, separator = " | " }: { data: ResumeData; separator?: string }) {
  return (
    <>
      {[data.personalInfo.email, data.personalInfo.phone, data.personalInfo.location]
        .filter(Boolean)
        .join(separator) || "email@example.com | Phone | Location"}
    </>
  );
}

function ExperienceSection({ data, compact = false }: { data: ResumeData; compact?: boolean }) {
  return (
    <section className={compact ? "mt-4" : "mt-5"}>
      <h2 className="text-xs font-bold uppercase tracking-normal text-slate-700">Experience</h2>
      <div className={compact ? "mt-2 space-y-3" : "mt-2 space-y-4"}>
        {data.experience.length ? (
          data.experience.map((item) => (
            <div key={item.id}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-sm font-semibold">{item.role || "Role"}</h3>
                  <p className="text-xs text-slate-600">{item.company || "Company"}</p>
                </div>
                <p className="text-right text-xs text-slate-500">
                  {[item.startDate, item.current ? "Present" : item.endDate].filter(Boolean).join(" - ")}
                </p>
              </div>
              <ul className={cn("mt-2 list-disc pl-5 text-sm text-slate-700", compact ? "space-y-0 leading-5" : "space-y-1 leading-5")}>
                {item.bullets.filter(Boolean).map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            </div>
          ))
        ) : (
          <p className="text-sm text-slate-500">Add experience bullets to build credibility.</p>
        )}
      </div>
    </section>
  );
}

function EducationBlock({ data }: { data: ResumeData }) {
  return (
    <div>
      <h2 className="text-xs font-bold uppercase tracking-normal text-slate-700">Education</h2>
      <div className="mt-2 space-y-2 text-sm">
        {data.education.map((item) => (
          <div key={item.id}>
            <p className="font-semibold">{item.degree || "Degree"}</p>
            <p className="text-slate-600">{item.school || "School"}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function SkillsBlock({ data }: { data: ResumeData }) {
  return (
    <div>
      <h2 className="text-xs font-bold uppercase tracking-normal text-slate-700">Skills</h2>
      <p className="mt-2 text-sm leading-6 text-slate-700">{data.skills.join(" | ") || "Skills will appear here"}</p>
    </div>
  );
}

export function ResumePreview({
  data,
  layout = "modern"
}: {
  data: ResumeData;
  layout?: ResumeLayout;
}) {
  if (layout === "classic") {
    return (
      <article className="mx-auto aspect-[0.707/1] w-full max-w-[760px] overflow-hidden rounded-lg border bg-white p-9 font-serif text-slate-950 shadow-sm">
        <header className="border-b-2 border-slate-800 pb-4 text-center">
          <h1 className="text-3xl font-bold uppercase">{data.personalInfo.fullName || "Candidate Name"}</h1>
          <p className="mt-2 text-sm">{data.personalInfo.headline || "Target Role"}</p>
          <p className="mt-2 text-xs text-slate-600">
            <ContactLine data={data} />
          </p>
        </header>

        <section className="mt-5">
          <h2 className="text-xs font-bold uppercase tracking-normal text-slate-800">Professional Profile</h2>
          <p className="mt-2 text-sm leading-6 text-slate-700">
            {data.summary || "A concise professional summary will appear here."}
          </p>
        </section>

        <ExperienceSection data={data} />

        <section className="mt-5 grid gap-5 sm:grid-cols-2">
          <EducationBlock data={data} />
          <SkillsBlock data={data} />
        </section>
      </article>
    );
  }

  if (layout === "compact") {
    return (
      <article className="mx-auto aspect-[0.707/1] w-full max-w-[760px] overflow-hidden rounded-lg border bg-white p-6 text-slate-950 shadow-sm">
        <header className="grid gap-4 border-b pb-4 sm:grid-cols-[1fr_180px]">
          <div>
            <h1 className="text-2xl font-bold">{data.personalInfo.fullName || "Candidate Name"}</h1>
            <p className="mt-1 text-sm font-medium text-indigo-700">
              {data.personalInfo.headline || "Target Role"}
            </p>
          </div>
          <p className="text-xs leading-5 text-slate-600 sm:text-right">
            <ContactLine data={data} separator={" / "} />
          </p>
        </header>

        <div className="mt-4 grid gap-5 sm:grid-cols-[1fr_170px]">
          <main>
            <section>
              <h2 className="text-xs font-bold uppercase tracking-normal text-slate-700">Summary</h2>
              <p className="mt-2 text-sm leading-5 text-slate-700">
                {data.summary || "A concise professional summary will appear here."}
              </p>
            </section>
            <ExperienceSection data={data} compact />
          </main>
          <aside className="space-y-5 border-slate-200 sm:border-l sm:pl-4">
            <SkillsBlock data={data} />
            <EducationBlock data={data} />
          </aside>
        </div>
      </article>
    );
  }

  return (
    <article className="mx-auto aspect-[0.707/1] w-full max-w-[760px] overflow-hidden rounded-lg border bg-white p-8 text-slate-950 shadow-sm">
      <header className="border-b pb-4">
        <h1 className="text-3xl font-bold">{data.personalInfo.fullName || "Candidate Name"}</h1>
        <p className="mt-1 text-sm font-medium text-teal-700">
          {data.personalInfo.headline || "Target Role"}
        </p>
        <p className="mt-2 text-xs text-slate-600">
          <ContactLine data={data} />
        </p>
      </header>

      <section className="mt-5">
        <h2 className="text-xs font-bold uppercase tracking-normal text-slate-700">Summary</h2>
        <p className="mt-2 text-sm leading-6 text-slate-700">
          {data.summary || "A concise professional summary will appear here."}
        </p>
      </section>

      <ExperienceSection data={data} />

      <section className="mt-5 grid gap-5 sm:grid-cols-2">
        <EducationBlock data={data} />
        <SkillsBlock data={data} />
      </section>
    </article>
  );
}
