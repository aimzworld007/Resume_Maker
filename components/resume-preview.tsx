import { ResumeData } from "@/types/resume";

export function ResumePreview({ data }: { data: ResumeData }) {
  return (
    <article className="mx-auto aspect-[0.707/1] w-full max-w-[760px] overflow-hidden rounded-lg border bg-white p-8 text-slate-950 shadow-sm">
      <header className="border-b pb-4">
        <h1 className="text-3xl font-bold">{data.personalInfo.fullName || "Candidate Name"}</h1>
        <p className="mt-1 text-sm font-medium text-teal-700">
          {data.personalInfo.headline || "Target Role"}
        </p>
        <p className="mt-2 text-xs text-slate-600">
          {[data.personalInfo.email, data.personalInfo.phone, data.personalInfo.location]
            .filter(Boolean)
            .join(" | ") || "email@example.com | Phone | Location"}
        </p>
      </header>

      <section className="mt-5">
        <h2 className="text-xs font-bold uppercase tracking-normal text-slate-700">Summary</h2>
        <p className="mt-2 text-sm leading-6 text-slate-700">
          {data.summary || "A concise professional summary will appear here."}
        </p>
      </section>

      <section className="mt-5">
        <h2 className="text-xs font-bold uppercase tracking-normal text-slate-700">Experience</h2>
        <div className="mt-2 space-y-4">
          {data.experience.length ? (
            data.experience.map((item) => (
              <div key={item.id}>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-sm font-semibold">{item.role}</h3>
                    <p className="text-xs text-slate-600">{item.company}</p>
                  </div>
                  <p className="text-right text-xs text-slate-500">
                    {[item.startDate, item.current ? "Present" : item.endDate].filter(Boolean).join(" - ")}
                  </p>
                </div>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-5 text-slate-700">
                  {item.bullets.map((bullet) => (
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

      <section className="mt-5 grid gap-5 sm:grid-cols-2">
        <div>
          <h2 className="text-xs font-bold uppercase tracking-normal text-slate-700">Education</h2>
          <div className="mt-2 space-y-2 text-sm">
            {data.education.map((item) => (
              <div key={item.id}>
                <p className="font-semibold">{item.degree}</p>
                <p className="text-slate-600">{item.school}</p>
              </div>
            ))}
          </div>
        </div>
        <div>
          <h2 className="text-xs font-bold uppercase tracking-normal text-slate-700">Skills</h2>
          <p className="mt-2 text-sm leading-6 text-slate-700">{data.skills.join(" | ")}</p>
        </div>
      </section>
    </article>
  );
}
