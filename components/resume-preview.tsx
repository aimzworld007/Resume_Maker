import type { CSSProperties } from "react";
import { ResumeData, ResumeLayout } from "@/types/resume";
import { cn } from "@/lib/utils";

function getAccentColor(data: ResumeData) {
  return data.customization?.accentColor || "#0f766e";
}

function getTextColor(data: ResumeData) {
  return data.customization?.textColor || "#111827";
}

function getHeadingColor(data: ResumeData) {
  return data.customization?.headingColor || "#334155";
}

function getFontWeight(data: ResumeData): CSSProperties["fontWeight"] {
  switch (data.customization?.fontWeight) {
    case "medium":
      return 500;
    case "bold":
      return 700;
    default:
      return 400;
  }
}

function getFontFamily(data: ResumeData, layout?: ResumeLayout) {
  switch (data.customization?.fontFamily) {
    case "inter":
      return "Inter, Arial, Helvetica, sans-serif";
    case "serif":
      return 'Georgia, "Times New Roman", serif';
    case "georgia":
      return 'Georgia, "Times New Roman", serif';
    case "garamond":
      return 'Garamond, "Times New Roman", serif';
    case "verdana":
      return "Verdana, Geneva, sans-serif";
    case "tahoma":
      return "Tahoma, Geneva, sans-serif";
    case "trebuchet":
      return '"Trebuchet MS", Arial, sans-serif';
    case "mono":
      return '"Courier New", Courier, monospace';
    case "courier":
      return '"Courier New", Courier, monospace';
    default:
      return layout === "classic" ? 'Georgia, "Times New Roman", serif' : "Arial, Helvetica, sans-serif";
  }
}

function getResumeStyle(data: ResumeData, layout?: ResumeLayout): CSSProperties {
  return {
    color: getTextColor(data),
    fontFamily: getFontFamily(data, layout),
    fontWeight: getFontWeight(data)
  };
}

function SignatureBlock({ data, inverse = false }: { data: ResumeData; inverse?: boolean }) {
  const signatureImage = data.customization?.signatureImage;
  const signatureText = data.customization?.signatureText;

  if (!signatureImage && !signatureText) return null;

  return (
    <section className="mt-5">
      <h2
        className={cn("text-xs font-bold uppercase tracking-normal", inverse ? "text-white" : "text-slate-700")}
        style={inverse ? undefined : { color: getHeadingColor(data) }}
      >
        Signature
      </h2>
      <div className="mt-2">
        {signatureImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={signatureImage} alt="Signature" className="h-12 max-w-[180px] object-contain" />
        ) : (
          <p className={cn("font-serif text-2xl", inverse ? "text-white" : "text-slate-900")}>{signatureText}</p>
        )}
      </div>
    </section>
  );
}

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
      <h2 className="text-xs font-bold uppercase tracking-normal text-slate-700" style={{ color: getHeadingColor(data) }}>Experience</h2>
      <div className={compact ? "mt-2 space-y-3" : "mt-2 space-y-4"}>
        {data.experience.length ? (
          data.experience.map((item) => (
            <div key={item.id}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-sm font-semibold" style={{ color: getTextColor(data) }}>{item.role || "Role"}</h3>
                  <p className="text-xs text-slate-600" style={{ color: getTextColor(data) }}>{item.company || "Company"}</p>
                </div>
                <p className="text-right text-xs text-slate-500">
                  {[item.startDate, item.current ? "Present" : item.endDate].filter(Boolean).join(" - ")}
                </p>
              </div>
              <ul
                className={cn("mt-2 list-disc pl-5 text-sm text-slate-700", compact ? "space-y-0 leading-5" : "space-y-1 leading-5")}
                style={{ color: getTextColor(data) }}
              >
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
      <h2 className="text-xs font-bold uppercase tracking-normal text-slate-700" style={{ color: getHeadingColor(data) }}>Education</h2>
      <div className="mt-2 space-y-2 text-sm">
        {data.education.map((item) => (
          <div key={item.id}>
            <p className="font-semibold" style={{ color: getTextColor(data) }}>{item.degree || "Degree"}</p>
            <p className="text-slate-600" style={{ color: getTextColor(data) }}>{item.school || "School"}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function SkillsBlock({ data }: { data: ResumeData }) {
  return (
    <div>
      <h2 className="text-xs font-bold uppercase tracking-normal text-slate-700" style={{ color: getHeadingColor(data) }}>Skills</h2>
      <p className="mt-2 text-sm leading-6 text-slate-700" style={{ color: getTextColor(data) }}>{data.skills.join(" | ") || "Skills will appear here"}</p>
    </div>
  );
}

function CertificationsBlock({ data }: { data: ResumeData }) {
  if (!data.certifications.length) return null;

  return (
    <div>
      <h2 className="text-xs font-bold uppercase tracking-normal text-slate-700" style={{ color: getHeadingColor(data) }}>Certifications</h2>
      <div className="mt-2 space-y-2 text-sm">
        {data.certifications.map((item) => (
          <div key={item.id}>
            <p className="font-semibold" style={{ color: getTextColor(data) }}>{item.name}</p>
            <p className="text-slate-600" style={{ color: getTextColor(data) }}>{[item.issuer, item.issuedAt].filter(Boolean).join(" | ")}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function PersonalDetailsBlock({ data }: { data: ResumeData }) {
  const details = [
    data.personalDetails?.nationality && `Nationality: ${data.personalDetails.nationality}`,
    data.personalDetails?.visaStatus && `Visa: ${data.personalDetails.visaStatus}`,
    data.personalDetails?.drivingLicense && `License: ${data.personalDetails.drivingLicense}`,
    data.personalDetails?.passportNo && `Passport: ${data.personalDetails.passportNo}`,
    data.personalDetails?.dateOfBirth && `DOB: ${data.personalDetails.dateOfBirth}`
  ].filter(Boolean);

  if (!details.length) return null;

  return (
    <div>
      <h2 className="text-xs font-bold uppercase tracking-normal text-slate-700" style={{ color: getHeadingColor(data) }}>Details</h2>
      <p className="mt-2 text-sm leading-6 text-slate-700" style={{ color: getTextColor(data) }}>{details.join(" | ")}</p>
    </div>
  );
}

function ProfilePhoto({ src, className }: { src?: string; className?: string }) {
  if (!src) return null;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="CV profile" className={cn("h-20 w-20 rounded-md object-cover", className)} />
  );
}

function CorporateSidebarSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-5">
      <h2 className="border-b border-white/25 pb-1 text-[10px] font-bold uppercase tracking-normal text-white">
        {title}
      </h2>
      <div className="mt-2 text-xs leading-5 text-white/85">{children}</div>
    </section>
  );
}

function CorporateMainSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-5">
      <h2 className="border-b border-slate-300 pb-1 text-xs font-bold uppercase tracking-normal text-slate-900">
        {title}
      </h2>
      <div className="mt-2 text-sm leading-6 text-slate-700">{children}</div>
    </section>
  );
}

export function ResumePreview({
  data,
  layout = "modern"
}: {
  data: ResumeData;
  layout?: ResumeLayout;
}) {
  const accentColor = getAccentColor(data);
  const resumeStyle = getResumeStyle(data, layout);

  if (layout === "executive") {
    return (
      <article className="mx-auto aspect-[0.707/1] w-full max-w-[760px] overflow-hidden rounded-lg border bg-white text-slate-950 shadow-sm" style={resumeStyle}>
        <header className="flex items-center gap-5 px-8 py-7 text-white" style={{ backgroundColor: accentColor }}>
          <ProfilePhoto src={data.personalInfo.photo} className="h-24 w-24 shrink-0 border border-white/20" />
          <div>
            <h1 className="text-4xl font-bold uppercase leading-tight">{data.personalInfo.fullName || "Candidate Name"}</h1>
            <p className="mt-2 text-base text-white/85">{data.personalInfo.headline || "Target Role"}</p>
            <p className="mt-3 text-xs text-white/75">
              <ContactLine data={data} separator="  |  " />
            </p>
          </div>
        </header>
        <div className="grid gap-6 px-8 py-7 sm:grid-cols-[1fr_240px]">
          <main>
            <CorporateMainSection title="Career Objective">
              <p>{data.summary || "A focused career objective will appear here."}</p>
            </CorporateMainSection>
            <CorporateMainSection title="Professional Experience">
              <div className="space-y-4">
                {data.experience.map((item) => (
                  <div key={item.id}>
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">{item.role || "Role"}</h3>
                        <p className="text-xs font-semibold text-slate-600">{[item.company, item.location].filter(Boolean).join(", ")}</p>
                      </div>
                      <p className="text-right text-xs text-slate-500">
                        {[item.startDate, item.current ? "Present" : item.endDate].filter(Boolean).join(" - ")}
                      </p>
                    </div>
                    <ul className="mt-2 list-disc space-y-1 pl-5">
                      {item.bullets.filter(Boolean).map((bullet) => (
                        <li key={bullet}>{bullet}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </CorporateMainSection>
          </main>
          <aside className="space-y-5 border-slate-200 sm:border-l sm:pl-5">
            <SkillsBlock data={data} />
            <EducationBlock data={data} />
            <CertificationsBlock data={data} />
            <PersonalDetailsBlock data={data} />
            <SignatureBlock data={data} />
            {data.languages.length ? (
              <div>
                <h2 className="text-xs font-bold uppercase tracking-normal text-slate-700" style={{ color: getHeadingColor(data) }}>Languages</h2>
                <p className="mt-2 text-sm leading-6 text-slate-700" style={{ color: getTextColor(data) }}>
                  {data.languages.map((item) => `${item.name} (${item.proficiency})`).join(" | ")}
                </p>
              </div>
            ) : null}
          </aside>
        </div>
      </article>
    );
  }

  if (layout === "corporate") {
    return (
      <article className="mx-auto grid aspect-[0.707/1] w-full max-w-[760px] overflow-hidden rounded-lg border bg-white text-slate-950 shadow-sm sm:grid-cols-[220px_1fr]" style={resumeStyle}>
        <aside className="px-6 py-8 text-white" style={{ backgroundColor: accentColor }}>
          <div className="mb-8">
            <ProfilePhoto src={data.personalInfo.photo} className="mb-4 h-24 w-24 border border-white/20" />
            <p className="text-xs uppercase tracking-normal text-white/60">Corporate Resume</p>
            <h1 className="mt-2 text-2xl font-bold uppercase leading-tight">
              {data.personalInfo.fullName || "Candidate Name"}
            </h1>
            <p className="mt-2 text-sm text-white/85">{data.personalInfo.headline || "Target Role"}</p>
          </div>

          <CorporateSidebarSection title="Contact">
            <p>{data.personalInfo.phone || "+971 000 000 000"}</p>
            <p>{data.personalInfo.email || "email@example.com"}</p>
            <p>{data.personalInfo.location || "Location"}</p>
            {data.personalInfo.linkedin ? <p>{data.personalInfo.linkedin}</p> : null}
          </CorporateSidebarSection>

          <CorporateSidebarSection title="Skills">
            <ul className="space-y-1">
              {(data.skills.length ? data.skills : ["Customer Service", "Communication", "Teamwork"]).map((skill) => (
                <li key={skill}>{skill}</li>
              ))}
            </ul>
          </CorporateSidebarSection>

          <CorporateSidebarSection title="Education">
            <div className="space-y-2">
              {data.education.length ? (
                data.education.map((item) => (
                  <div key={item.id}>
                    <p className="font-semibold text-white">{item.degree || "Degree"}</p>
                    <p>{item.school || "School"}</p>
                  </div>
                ))
              ) : (
                <p>Education details</p>
              )}
            </div>
          </CorporateSidebarSection>

          <CorporateSidebarSection title="Languages">
            <p>
              {data.languages.length
                ? data.languages.map((item) => item.name).join(" | ")
                : "English | Hindi"}
            </p>
          </CorporateSidebarSection>

          <CorporateSidebarSection title="Details">
            <p>{data.personalDetails?.nationality}</p>
            <p>{data.personalDetails?.visaStatus}</p>
            <p>{data.personalDetails?.drivingLicense}</p>
          </CorporateSidebarSection>
          <SignatureBlock data={data} inverse />
        </aside>

        <main className="px-8 py-8">
          <CorporateMainSection title="Summary">
            <p>{data.summary || "A concise professional summary will appear here."}</p>
          </CorporateMainSection>

          <CorporateMainSection title="Work Experience">
            <div className="space-y-4">
              {data.experience.length ? (
                data.experience.map((item) => (
                  <div key={item.id}>
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="text-sm font-bold uppercase text-slate-900">{item.role || "Role"}</h3>
                        <p className="text-xs font-semibold text-slate-600">{item.company || "Company"}</p>
                      </div>
                      <p className="text-right text-xs text-slate-500">
                        {[item.startDate, item.current ? "Present" : item.endDate].filter(Boolean).join(" - ")}
                      </p>
                    </div>
                    <ul className="mt-2 list-disc space-y-1 pl-5">
                      {item.bullets.filter(Boolean).map((bullet) => (
                        <li key={bullet}>{bullet}</li>
                      ))}
                    </ul>
                  </div>
                ))
              ) : (
                <p>Add work experience to complete this corporate CV.</p>
              )}
            </div>
          </CorporateMainSection>

          {data.projects.length ? (
            <CorporateMainSection title="Projects">
              <div className="space-y-3">
                {data.projects.map((project) => (
                  <div key={project.id}>
                    <p className="font-semibold text-slate-900">{project.name}</p>
                    <p>{project.description}</p>
                  </div>
                ))}
              </div>
            </CorporateMainSection>
          ) : null}

          {data.certifications.length ? (
            <CorporateMainSection title="Certifications">
              <div className="space-y-2">
                {data.certifications.map((item) => (
                  <div key={item.id}>
                    <p className="font-semibold text-slate-900">{item.name}</p>
                    <p>{[item.issuer, item.issuedAt].filter(Boolean).join(" | ")}</p>
                  </div>
                ))}
              </div>
            </CorporateMainSection>
          ) : null}

          <CorporateMainSection title="Declaration">
            <p>
              I hereby confirm that the above-mentioned information is correct to the best of my knowledge.
            </p>
          </CorporateMainSection>
        </main>
      </article>
    );
  }

  if (layout === "classic") {
    return (
      <article className="mx-auto aspect-[0.707/1] w-full max-w-[760px] overflow-hidden rounded-lg border bg-white p-9 text-slate-950 shadow-sm" style={resumeStyle}>
        <header className="border-b-2 pb-4 text-center" style={{ borderColor: accentColor }}>
          <ProfilePhoto src={data.personalInfo.photo} className="mx-auto mb-3 rounded-full" />
          <h1 className="text-3xl font-bold uppercase" style={{ color: getHeadingColor(data) }}>{data.personalInfo.fullName || "Candidate Name"}</h1>
          <p className="mt-2 text-sm" style={{ color: accentColor }}>{data.personalInfo.headline || "Target Role"}</p>
          <p className="mt-2 text-xs text-slate-600">
            <ContactLine data={data} />
          </p>
        </header>

        <section className="mt-5">
          <h2 className="text-xs font-bold uppercase tracking-normal text-slate-800" style={{ color: getHeadingColor(data) }}>Professional Profile</h2>
          <p className="mt-2 text-sm leading-6 text-slate-700" style={{ color: getTextColor(data) }}>
            {data.summary || "A concise professional summary will appear here."}
          </p>
        </section>

        <ExperienceSection data={data} />

        <section className="mt-5 grid gap-5 sm:grid-cols-2">
          <EducationBlock data={data} />
          <SkillsBlock data={data} />
          <CertificationsBlock data={data} />
          <PersonalDetailsBlock data={data} />
          <SignatureBlock data={data} />
        </section>
      </article>
    );
  }

  if (layout === "compact") {
    return (
      <article className="mx-auto aspect-[0.707/1] w-full max-w-[760px] overflow-hidden rounded-lg border bg-white p-6 text-slate-950 shadow-sm" style={resumeStyle}>
        <header className="grid gap-4 border-b pb-4 sm:grid-cols-[1fr_180px]">
          <div>
            <ProfilePhoto src={data.personalInfo.photo} className="mb-3 h-16 w-16" />
            <h1 className="text-2xl font-bold" style={{ color: getHeadingColor(data) }}>{data.personalInfo.fullName || "Candidate Name"}</h1>
            <p className="mt-1 text-sm font-medium" style={{ color: accentColor }}>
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
              <h2 className="text-xs font-bold uppercase tracking-normal text-slate-700" style={{ color: getHeadingColor(data) }}>Summary</h2>
              <p className="mt-2 text-sm leading-5 text-slate-700" style={{ color: getTextColor(data) }}>
                {data.summary || "A concise professional summary will appear here."}
              </p>
            </section>
            <ExperienceSection data={data} compact />
          </main>
          <aside className="space-y-5 border-slate-200 sm:border-l sm:pl-4">
            <SkillsBlock data={data} />
            <EducationBlock data={data} />
            <CertificationsBlock data={data} />
            <PersonalDetailsBlock data={data} />
            <SignatureBlock data={data} />
          </aside>
        </div>
      </article>
    );
  }

  return (
    <article className="mx-auto aspect-[0.707/1] w-full max-w-[760px] overflow-hidden rounded-lg border bg-white p-8 text-slate-950 shadow-sm" style={resumeStyle}>
      <header className="flex items-start gap-4 border-b pb-4">
        <ProfilePhoto src={data.personalInfo.photo} className="shrink-0" />
        <div>
          <h1 className="text-3xl font-bold" style={{ color: getHeadingColor(data) }}>{data.personalInfo.fullName || "Candidate Name"}</h1>
          <p className="mt-1 text-sm font-medium" style={{ color: accentColor }}>
            {data.personalInfo.headline || "Target Role"}
          </p>
          <p className="mt-2 text-xs text-slate-600">
            <ContactLine data={data} />
          </p>
        </div>
      </header>

      <section className="mt-5">
        <h2 className="text-xs font-bold uppercase tracking-normal text-slate-700" style={{ color: getHeadingColor(data) }}>Summary</h2>
        <p className="mt-2 text-sm leading-6 text-slate-700" style={{ color: getTextColor(data) }}>
          {data.summary || "A concise professional summary will appear here."}
        </p>
      </section>

      <ExperienceSection data={data} />

      <section className="mt-5 grid gap-5 sm:grid-cols-2">
        <EducationBlock data={data} />
        <SkillsBlock data={data} />
        <CertificationsBlock data={data} />
        <PersonalDetailsBlock data={data} />
        <SignatureBlock data={data} />
      </section>
    </article>
  );
}
