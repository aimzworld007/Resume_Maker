import type { ComponentType, CSSProperties } from "react";
import {
  BadgeCheck,
  Briefcase,
  Github,
  Globe,
  GraduationCap,
  Flag,
  Heart,
  Landmark,
  Languages,
  Link as LinkIcon,
  Linkedin,
  Mail,
  MapPin,
  MessageCircle,
  Sparkles,
  UserRound,
  Users
} from "lucide-react";
import { ResumeData, ResumeLayout } from "@/types/resume";
import { cn } from "@/lib/utils";
import { isResumeSectionInPlacement } from "@/lib/resume-section-placement";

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

function getSignatureFontFamily(data: ResumeData) {
  switch (data.customization?.signatureFont) {
    case "handwriting":
      return '"Lucida Handwriting", "Apple Chancery", cursive';
    case "classic":
      return 'Georgia, "Times New Roman", serif';
    case "clean":
      return "Arial, Helvetica, sans-serif";
    default:
      return '"Segoe Script", "Brush Script MT", cursive';
  }
}

function getSignatureFontSize(data: ResumeData) {
  switch (data.customization?.signatureSize) {
    case "large":
      return "28px";
    case "medium":
      return "23px";
    default:
      return "19px";
  }
}

function getResumeStyle(data: ResumeData, layout?: ResumeLayout): CSSProperties {
  return {
    color: getTextColor(data),
    fontFamily: getFontFamily(data, layout),
    fontWeight: getFontWeight(data)
  };
}

type ResumeIcon = ComponentType<{ className?: string }>;

function SectionHeading({
  data,
  title,
  icon: Icon,
  inverse = false,
  className
}: {
  data: ResumeData;
  title: string;
  icon: ResumeIcon;
  inverse?: boolean;
  className?: string;
}) {
  const color = inverse ? undefined : getHeadingColor(data);

  return (
    <h2
      className={cn(
        "flex items-center gap-2 text-xs font-bold uppercase tracking-normal",
        inverse ? "text-white" : "text-slate-700",
        className
      )}
      style={color ? { color } : undefined}
    >
      <span
        className={cn(
          "inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-sm",
          inverse ? "bg-white/15 text-white" : "bg-slate-100"
        )}
        style={inverse ? undefined : { color: getAccentColor(data), backgroundColor: `${getAccentColor(data)}14` }}
      >
        <Icon className="h-3.5 w-3.5" />
      </span>
      {title}
    </h2>
  );
}

function getContactItems(data: ResumeData) {
  return [
    data.personalInfo.email && { label: data.personalInfo.email, icon: Mail },
    data.personalInfo.phone && { label: data.personalInfo.phone, icon: MessageCircle, title: "WhatsApp / Phone" },
    (data.personalInfo.location || data.personalInfo.country) && {
      label: [data.personalInfo.location, data.personalInfo.country].filter(Boolean).join(", "),
      icon: MapPin
    },
    ...(data.personalInfo.socialLinks?.length
      ? data.personalInfo.socialLinks.filter((link) => link.url?.trim()).map((link) => ({
          label: link.url,
          icon: link.type === "LinkedIn" ? Linkedin : link.type === "GitHub" ? Github : Globe,
          title: link.type
        }))
      : [
          data.personalInfo.website && { label: data.personalInfo.website, icon: Globe },
          data.personalInfo.linkedin && { label: data.personalInfo.linkedin, icon: Linkedin },
          data.personalInfo.github && { label: data.personalInfo.github, icon: Github }
        ])
  ].filter(Boolean) as Array<{ label: string; icon: ResumeIcon; title?: string }>;
}

function ContactItems({
  data,
  inverse = false,
  compact = false,
  align = "left"
}: {
  data: ResumeData;
  inverse?: boolean;
  compact?: boolean;
  align?: "left" | "center" | "right";
}) {
  const items = getContactItems(data);
  const fallbackItems: Array<{ label: string; icon: ResumeIcon; title?: string }> = [
    { label: "email@example.com", icon: Mail },
    { label: "Phone / WhatsApp", icon: MessageCircle },
    { label: "Location", icon: MapPin }
  ];
  const visibleItems = items.length ? items : fallbackItems;

  return (
    <div
      className={cn(
        "flex flex-wrap gap-1.5 text-xs",
        align === "center" && "justify-center",
        align === "right" && "justify-end"
      )}
    >
      {visibleItems.map(({ label, icon: Icon, title }) => (
        <span
          key={label}
          title={title || label}
          className={cn(
            "inline-flex min-w-0 max-w-full items-center gap-1.5 rounded-sm border leading-none",
            compact ? "px-1.5 py-1" : "px-2 py-1.5",
            inverse ? "border-white/20 bg-white/10 text-white/85" : "border-slate-200 bg-white text-slate-600"
          )}
        >
          <Icon className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{label}</span>
        </span>
      ))}
    </div>
  );
}

function getLanguageLevelScore(proficiency?: string) {
  const value = proficiency?.toLowerCase() ?? "";

  if (value.includes("native") || value.includes("bilingual") || value.includes("mother")) return 5;
  if (value.includes("fluent") || value.includes("advanced")) return 4;
  if (value.includes("professional") || value.includes("working") || value.includes("business")) return 3;
  if (value.includes("conversation") || value.includes("intermediate")) return 2;
  if (value.includes("basic") || value.includes("beginner") || value.includes("elementary")) return 1;

  return proficiency ? 3 : 0;
}

function formatLanguageLabel(item: ResumeData["languages"][number]) {
  return [item.name, item.proficiency].filter(Boolean).join(" - ");
}

function SmartLanguageList({
  data,
  languages,
  inverse = false,
  compact = false,
  bars = true
}: {
  data: ResumeData;
  languages?: ResumeData["languages"];
  inverse?: boolean;
  compact?: boolean;
  bars?: boolean;
}) {
  const items = (languages ?? data.languages).filter((item) => item.name || item.proficiency);
  const accent = getAccentColor(data);

  if (!items.length) return null;

  if (!bars) {
    return (
      <div className="flex flex-wrap gap-1.5">
        {items.map((item) => (
          <span
            key={item.id}
            className={cn(
              "rounded-sm px-1.5 py-0.5 text-[10px] font-medium",
              inverse ? "bg-white/15 text-white" : "bg-slate-100 text-slate-700"
            )}
          >
            {formatLanguageLabel(item)}
          </span>
        ))}
      </div>
    );
  }

  return (
    <div className={cn(compact ? "space-y-1.5" : "space-y-2")}>
      {items.map((item) => {
        const score = getLanguageLevelScore(item.proficiency);

        return (
          <div key={item.id}>
            <div className="flex items-center justify-between gap-2">
              <span className="truncate font-semibold">{item.name || "Language"}</span>
              {item.proficiency ? (
                <span className={cn("shrink-0 text-[10px]", inverse ? "text-white/60" : "text-slate-500")}>{item.proficiency}</span>
              ) : null}
            </div>
            <div className={cn("mt-1 grid grid-cols-5 gap-1", compact && "gap-0.5")}>
              {Array.from({ length: 5 }).map((_, index) => (
                <span
                  key={index}
                  className={cn("h-1 rounded-full", inverse ? "bg-white/20" : "bg-slate-200")}
                  style={index < score ? { backgroundColor: inverse ? "#ffffff" : accent } : undefined}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function SignatureBlock({ data, inverse = false }: { data: ResumeData; inverse?: boolean }) {
  const signatureImage = data.customization?.signatureImage;
  const signatureText = data.customization?.signatureText;

  if (!signatureImage && !signatureText) return null;

  return (
    <section className="mt-5">
      <SectionHeading data={data} title="Signature" icon={BadgeCheck} inverse={inverse} />
      <div className="mt-2">
        {signatureImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={signatureImage} alt="Signature" className="h-12 max-w-[180px] object-contain" />
        ) : (
          <p
            className={cn(inverse ? "text-white" : "text-slate-900", data.customization?.signatureFont === "clean" && "italic")}
            style={{ fontFamily: getSignatureFontFamily(data), fontSize: getSignatureFontSize(data) }}
          >
            {signatureText}
          </p>
        )}
      </div>
    </section>
  );
}

function CustomSectionsBlock({
  data,
  inverse = false,
  limit
}: {
  data: ResumeData;
  inverse?: boolean;
  limit?: number;
}) {
  const sections = (data.customSections ?? []).slice(0, limit);
  if (!sections.length) return null;

  return (
    <>
      {sections.map((section) => (
        <div key={section.id}>
          <SectionHeading data={data} title={section.title} icon={LinkIcon} inverse={inverse} />
          <div className={cn("mt-2 space-y-1.5 text-sm", inverse ? "text-white/85" : "text-slate-700")}>
            {section.fields.map((field) => (
              <p key={field.id}>
                <span className="font-semibold">{field.label}:</span> {field.value}
              </p>
            ))}
          </div>
        </div>
      ))}
    </>
  );
}

function ExperienceSection({ data, compact = false }: { data: ResumeData; compact?: boolean }) {
  return (
    <section className={compact ? "mt-4" : "mt-5"}>
      <SectionHeading data={data} title="Experience" icon={Briefcase} />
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
  if (!data.education.length) return null;

  return (
    <div>
      <SectionHeading data={data} title="Education" icon={GraduationCap} />
      <div className="mt-2 space-y-2 text-sm">
        {data.education.map((item) => (
          <div key={item.id}>
            <p className="font-semibold" style={{ color: getTextColor(data) }}>{item.degree || "Degree"}{item.showResult && item.result ? ` — Result: ${item.result}${item.resultTotal ? ` / ${item.resultTotal}` : ""}` : ""}</p>
            <p className="text-slate-600" style={{ color: getTextColor(data) }}>{item.school || "School"}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function SkillsBlock({ data }: { data: ResumeData }) {
  if (!data.skills.length) return null;

  return (
    <div>
      <SectionHeading data={data} title="Skills" icon={Sparkles} />
      <p className="mt-2 text-sm leading-6 text-slate-700" style={{ color: getTextColor(data) }}>{data.skills.join(" | ")}</p>
    </div>
  );
}

function HobbiesBlock({ data }: { data: ResumeData }) {
  if (!data.hobbies?.length) return null;

  return (
    <div>
      <SectionHeading data={data} title="Hobbies" icon={Heart} />
      <p className="mt-2 text-sm leading-6 text-slate-700" style={{ color: getTextColor(data) }}>{data.hobbies.join(" | ")}</p>
    </div>
  );
}

function CertificationsBlock({ data }: { data: ResumeData }) {
  if (!data.certifications.length) return null;

  return (
    <div>
      <SectionHeading data={data} title="Certifications" icon={BadgeCheck} />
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
    data.personalDetails?.emiratesId && `EID: ${data.personalDetails.emiratesId}`,
    data.personalDetails?.dateOfBirth && `DOB: ${data.personalDetails.dateOfBirth}`
  ].filter(Boolean);

  if (!details.length) return null;

  return (
    <div>
      <SectionHeading data={data} title="Details" icon={UserRound} />
      <p className="mt-2 text-sm leading-6 text-slate-700" style={{ color: getTextColor(data) }}>{details.join(" | ")}</p>
    </div>
  );
}

function ProfilePhoto({ src, className }: { src?: string; className?: string }) {
  if (!src) return null;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="CV profile" className={cn("h-24 w-24 rounded-md object-cover object-center", className)} />
  );
}

function CorporateSidebarSection({
  data,
  title,
  children,
  icon: Icon = LinkIcon
}: {
  data: ResumeData;
  title: string;
  children: React.ReactNode;
  icon?: ResumeIcon;
}) {
  return (
    <section className="mt-5">
      <SectionHeading data={data} title={title} icon={Icon} inverse className="border-b border-white/25 pb-1 text-[10px]" />
      <div className="mt-2 text-xs leading-5 text-white/85">{children}</div>
    </section>
  );
}

function CorporateMainSection({ title, children, data, icon = LinkIcon }: { title: string; children: React.ReactNode; data?: ResumeData; icon?: ResumeIcon }) {
  return (
    <section className="mt-5">
      {data ? (
        <SectionHeading data={data} title={title} icon={icon} className="border-b border-slate-300 pb-1 text-slate-900" />
      ) : (
        <h2 className="border-b border-slate-300 pb-1 text-xs font-bold uppercase tracking-normal text-slate-900">
          {title}
        </h2>
      )}
      <div className="mt-2 text-sm leading-6 text-slate-700">{children}</div>
    </section>
  );
}

type DocxOnePageLayout = Extract<
  ResumeLayout,
  | "docx-minimalist"
  | "docx-executive"
  | "docx-professional"
  | "docx-elon"
  | "docx-fresher"
  | "docx-modern"
  | "docx-pro"
>;

const docxOnePageLayouts: readonly DocxOnePageLayout[] = [
  "docx-minimalist",
  "docx-executive",
  "docx-professional",
  "docx-elon",
  "docx-fresher",
  "docx-modern",
  "docx-pro"
];

function isDocxOnePageLayout(layout: ResumeLayout): layout is DocxOnePageLayout {
  return docxOnePageLayouts.includes(layout as DocxOnePageLayout);
}

function DocxOnePageSection({
  data,
  title,
  icon,
  children,
  inverse = false,
  tight = false
}: {
  data: ResumeData;
  title: string;
  icon: ResumeIcon;
  children: React.ReactNode;
  inverse?: boolean;
  tight?: boolean;
}) {
  return (
    <section className={cn("docx-one-page-section", tight ? "mt-3" : "mt-4")}>
      <SectionHeading data={data} title={title} icon={icon} inverse={inverse} />
      <div className={cn("mt-1.5 text-[11px] leading-5", inverse ? "text-white/85" : "text-slate-700")}>{children}</div>
    </section>
  );
}

function DocxOnePagePreview({ data, layout }: { data: ResumeData; layout: DocxOnePageLayout }) {
  const accentColor = getAccentColor(data);
  const textColor = getTextColor(data);
  const headingColor = getHeadingColor(data);
  const isDarkSidebar = layout === "docx-executive" || layout === "docx-pro";
  const isMinimal = layout === "docx-minimalist";
  const isFresher = layout === "docx-fresher";
  const isElon = layout === "docx-elon";
  const contentScore =
    data.summary.split(/\s+/).filter(Boolean).length / 22 +
    data.experience.length * 3 +
    data.experience.reduce((total, item) => total + item.bullets.filter(Boolean).length, 0) +
    data.education.length +
    data.skills.length / 4 +
    data.projects.length * 2 +
    data.certifications.length +
    (data.customSections ?? []).length * 2;
  const compactMode = contentScore > 22 || Boolean(data.personalInfo.photo);
  const experienceLimit = isFresher ? 1 : isElon ? (compactMode ? 3 : 4) : compactMode ? 2 : 3;
  const bulletLimit = compactMode ? 1 : isElon || layout === "docx-pro" ? 2 : 1;
  const experience = data.experience.slice(0, experienceLimit);
  const education = data.education.slice(0, isFresher ? (compactMode ? 2 : 3) : 2);
  const skills = data.skills.slice(0, isFresher ? (compactMode ? 14 : 20) : compactMode ? 10 : 16);
  const projects = data.projects.slice(0, isFresher && !compactMode ? 2 : 1);
  const certifications = data.certifications.slice(0, compactMode ? 2 : 3);
  const languages = data.languages.slice(0, compactMode ? 3 : 4);
  const customSections = (data.customSections ?? []).slice(0, compactMode ? 1 : 2);
  const isMain = (section: Parameters<typeof isResumeSectionInPlacement>[1]) =>
    isResumeSectionInPlacement(layout, section, "main");
  const isSidebar = (section: Parameters<typeof isResumeSectionInPlacement>[1]) =>
    isResumeSectionInPlacement(layout, section, "sidebar");
  const personalDetails = [
    data.personalDetails?.nationality && `Nationality: ${data.personalDetails.nationality}`,
    data.personalDetails?.visaStatus && `Visa: ${data.personalDetails.visaStatus}`,
    data.personalDetails?.drivingLicense && `License: ${data.personalDetails.drivingLicense}`
  ].filter(Boolean);
  const hasMainBody = Boolean(experience.length || (isMain("education") && education.length) || projects.length || certifications.length || customSections.length);
  const promoteSidebarSections = !hasMainBody && Boolean(skills.length || education.length);
  const onePageClassName = cn(
    "docx-one-page mx-auto aspect-[0.707/1] w-full max-w-[760px] overflow-hidden rounded-lg border bg-white text-slate-950 shadow-sm",
    compactMode && "text-[95%] [&_.docx-one-page-section]:mt-2.5"
  );

  const Summary = (
    <DocxOnePageSection data={data} title={isElon ? "Profile" : "Profile"} icon={UserRound} tight={isMinimal}>
      <p style={{ color: textColor }}>
        {data.summary || "A concise professional profile will appear here."}
      </p>
    </DocxOnePageSection>
  );

  const Experience = (
    <DocxOnePageSection data={data} title={isFresher ? "Internship / Experience" : "Experience"} icon={Briefcase} tight>
      <div className="space-y-2">
        {experience.length ? (
          experience.map((item) => (
            <div key={item.id}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-bold" style={{ color: headingColor }}>{item.role || "Role"}</p>
                  <p className="text-[10px] text-slate-500">{[item.company || "Company", item.location].filter(Boolean).join(", ")}</p>
                </div>
                <p className="shrink-0 text-right text-[10px] text-slate-500">
                  {[item.startDate, item.current ? "Present" : item.endDate].filter(Boolean).join(" - ")}
                </p>
              </div>
              <ul className="mt-1 list-disc pl-4">
                {(item.bullets.filter(Boolean).slice(0, bulletLimit).length ? item.bullets.filter(Boolean).slice(0, bulletLimit) : ["Add impact-focused achievement bullet."]).map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            </div>
          ))
        ) : (
          <p>Add work experience, internships, or projects.</p>
        )}
      </div>
    </DocxOnePageSection>
  );

  const Education = (
    <DocxOnePageSection data={data} title="Education" icon={GraduationCap} inverse={isDarkSidebar} tight>
      <div className="space-y-1.5">
        {(education.length ? education : [{ id: "edu", degree: "Degree", school: "School" }]).map((item) => (
          <div key={item.id}>
            <p className="font-semibold">{item.degree || "Degree"}</p>
            <p className={cn("text-[10px]", isDarkSidebar ? "text-white/70" : "text-slate-500")}>
              {[item.school || "School", item.location, item.endDate].filter(Boolean).join(" | ")}
            </p>
          </div>
        ))}
      </div>
    </DocxOnePageSection>
  );

  const Skills = (
    <DocxOnePageSection data={data} title="Skills" icon={Sparkles} inverse={isDarkSidebar} tight>
      <div className="flex flex-wrap gap-1">
        {(skills.length ? skills : ["Communication", "MS Office", "Teamwork", "Problem Solving"]).map((skill) => (
          <span
            key={skill}
            className={cn(
              "rounded-sm px-1.5 py-0.5 text-[10px]",
              isDarkSidebar ? "bg-white/15 text-white" : "bg-slate-100 text-slate-700"
            )}
          >
            {skill}
          </span>
        ))}
      </div>
    </DocxOnePageSection>
  );

  const CoreMainContent = (
    <>
      {isMain("education") ? Education : null}
      {isMain("skills") ? Skills : null}
    </>
  );

  const CoreSidebarContent = (
    <>
      {isSidebar("skills") ? Skills : null}
      {isSidebar("education") ? Education : null}
    </>
  );

  const SideContent = (
    <>
      <DocxOnePageSection data={data} title="Contact" icon={MessageCircle} inverse={isDarkSidebar} tight>
        <ContactItems data={data} inverse={isDarkSidebar} compact />
      </DocxOnePageSection>
      {CoreSidebarContent}
      {isSidebar("languages") && languages.length ? (
        <DocxOnePageSection data={data} title="Languages" icon={Languages} inverse={isDarkSidebar} tight>
          <SmartLanguageList data={data} languages={languages} inverse={isDarkSidebar} compact />
        </DocxOnePageSection>
      ) : null}
      {isSidebar("hobbies") && data.hobbies?.length ? (
        <DocxOnePageSection data={data} title="Hobbies" icon={Heart} inverse={isDarkSidebar} tight>
          <p>{data.hobbies.join(" | ")}</p>
        </DocxOnePageSection>
      ) : null}
      {isSidebar("personalDetails") && personalDetails.length ? (
        <DocxOnePageSection data={data} title="Details" icon={UserRound} inverse={isDarkSidebar} tight>
          <p>{personalDetails.join(" | ")}</p>
        </DocxOnePageSection>
      ) : null}
      {isSidebar("signature") ? <SignatureBlock data={data} inverse={isDarkSidebar} /> : null}
    </>
  );

  const MainExtras = (
    <>
      {projects.length ? (
        <DocxOnePageSection data={data} title={isFresher ? "Academic Projects" : "Projects"} icon={LinkIcon} tight>
          <div className="space-y-1">
            {projects.map((project) => (
              <div key={project.id}>
                <p className="font-semibold" style={{ color: headingColor }}>{project.name}</p>
                <p>{project.description}</p>
              </div>
            ))}
          </div>
        </DocxOnePageSection>
      ) : null}
      {certifications.length ? (
        <DocxOnePageSection data={data} title="Certifications" icon={BadgeCheck} tight>
          <p>{certifications.map((item) => [item.name, item.issuer].filter(Boolean).join(" - ")).join(" | ")}</p>
        </DocxOnePageSection>
      ) : null}
      {customSections.map((section) => (
        <DocxOnePageSection key={section.id} data={data} title={section.title} icon={LinkIcon} tight>
          <div className="space-y-1">
            {section.fields.slice(0, compactMode ? 3 : 4).map((field) => (
              <p key={field.id}>
                <span className="font-semibold">{field.label}:</span> {field.value}
              </p>
            ))}
          </div>
        </DocxOnePageSection>
      ))}
    </>
  );

  if (isMinimal) {
    return (
      <article className={cn(onePageClassName, "p-8")} style={getResumeStyle(data, layout)}>
        <header className="flex items-center justify-center gap-4 border-b pb-4 text-center" style={{ borderColor: accentColor }}>
          <ProfilePhoto src={data.personalInfo.photo} className="h-20 w-20 shrink-0 rounded-full" />
          <div>
            <h1 className="text-3xl font-bold uppercase tracking-normal" style={{ color: headingColor }}>{data.personalInfo.fullName || "Candidate Name"}</h1>
            <p className="mt-1 text-sm" style={{ color: accentColor }}>{data.personalInfo.headline || "Target Role"}</p>
            <div className="mt-2"><ContactItems data={data} compact align="center" /></div>
          </div>
        </header>
        <div className="grid gap-5 pt-3 sm:grid-cols-[1fr_210px]">
          <main>{Summary}{CoreMainContent}{promoteSidebarSections ? CoreSidebarContent : null}{Experience}{MainExtras}</main>
          <aside>{promoteSidebarSections ? null : CoreSidebarContent}{isSidebar("languages") && languages.length ? <DocxOnePageSection data={data} title="Languages" icon={Languages} tight><SmartLanguageList data={data} languages={languages} compact /></DocxOnePageSection> : null}{isSidebar("hobbies") && data.hobbies?.length && !compactMode ? <DocxOnePageSection data={data} title="Hobbies" icon={Heart} tight><p>{data.hobbies.join(" | ")}</p></DocxOnePageSection> : null}{isSidebar("signature") ? <SignatureBlock data={data} /> : null}</aside>
        </div>
      </article>
    );
  }

  return (
    <article className={cn(onePageClassName, "grid sm:grid-cols-[220px_1fr]")} style={getResumeStyle(data, layout)}>
      <aside
        className={cn("p-6", isDarkSidebar ? "text-white" : "border-r bg-slate-50 text-slate-900")}
        style={isDarkSidebar ? { backgroundColor: isElon ? "#111827" : accentColor } : { borderColor: `${accentColor}33` }}
      >
        <ProfilePhoto src={data.personalInfo.photo} className="mb-4 h-24 w-24" />
        <p className={cn("text-[10px] font-bold uppercase tracking-normal", isDarkSidebar ? "text-white/60" : "text-slate-500")}>
          {layout === "docx-professional" ? "Professional CV" : layout === "docx-modern" ? "Modern Resume" : layout === "docx-fresher" ? "Fresher Resume" : "One Page Resume"}
        </p>
        <h1 className="mt-2 text-2xl font-bold uppercase leading-tight" style={isDarkSidebar ? undefined : { color: headingColor }}>
          {data.personalInfo.fullName || (isElon ? "ELON MUSK" : "Candidate Name")}
        </h1>
        <p className={cn("mt-2 text-xs font-semibold", isDarkSidebar ? "text-white/80" : "text-slate-600")} style={isDarkSidebar ? undefined : { color: accentColor }}>
          {data.personalInfo.headline || "Target Role"}
        </p>
        {promoteSidebarSections ? (
          <>
            <DocxOnePageSection data={data} title="Contact" icon={MessageCircle} inverse={isDarkSidebar} tight>
              <ContactItems data={data} inverse={isDarkSidebar} compact />
            </DocxOnePageSection>
            {languages.length ? (
              <DocxOnePageSection data={data} title="Languages" icon={Languages} inverse={isDarkSidebar} tight>
                <SmartLanguageList data={data} languages={languages} inverse={isDarkSidebar} compact />
              </DocxOnePageSection>
            ) : null}
            <SignatureBlock data={data} inverse={isDarkSidebar} />
          </>
        ) : SideContent}
      </aside>
      <main className={cn("p-6", isElon && "border-t-8")} style={isElon ? { borderColor: accentColor } : undefined}>
        {isFresher ? (
          <>
            {Summary}
            {CoreMainContent}
            {promoteSidebarSections ? CoreSidebarContent : null}
            {MainExtras}
            {Experience}
          </>
        ) : (
          <>
            {Summary}
            {CoreMainContent}
            {promoteSidebarSections ? CoreSidebarContent : null}
            {Experience}
            {MainExtras}
          </>
        )}
      </main>
    </article>
  );
}

function ThreeDTemplateHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="border-y border-[#24292d] py-1.5 text-[10px] font-extrabold uppercase tracking-[0.22em] text-[#24292d]">
      {children}
    </h2>
  );
}

function ThreeDTemplateTimelineItem({
  date,
  title,
  subtitle,
  children
}: {
  date: string;
  title: string;
  subtitle?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="relative border-l border-[#b9bdc0] pl-5">
      <span className="absolute -left-[4.5px] top-1.5 h-2 w-2 rounded-full bg-[#2c3338] shadow-[0_0_0_2px_white,0_0_0_3px_#b9bdc0]" />
      <p className="text-[9px] font-bold text-[#5b6268]">{date || "2014 - 2016"}</p>
      <p className="mt-1 text-[10px] font-extrabold uppercase leading-tight text-[#24292d]">{title}</p>
      {subtitle ? <p className="text-[8px] font-bold uppercase text-[#697179]">{subtitle}</p> : null}
      <div className="mt-1.5 text-[9.5px] leading-4 text-[#6f767c]">{children}</div>
    </div>
  );
}

function ThreeDTemplatePreview({ data }: { data: ResumeData }) {
  const contact = [
    data.personalInfo.phone || "000.1234.5678",
    data.personalInfo.email || "info@example.com",
    data.personalInfo.website || data.personalInfo.linkedin || "www.yourwebsite.com"
  ];
  const skills = (data.skills.length ? data.skills : ["Photoshop", "Illustrator", "Microsoft Word", "Microsoft Excel"]).slice(0, 6);
  const skillWidths = ["91%", "79%", "86%", "73%", "82%", "68%"];
  const references = (data.references ?? []).slice(0, 2);
  const fallbackReferences = references.length
    ? references
    : [{ id: "ref", name: "Michael Smith", relation: "CEO", contact: "P: 000.1234.5678" }];
  const experiences = data.experience.slice(0, 4);
  const education = data.education.slice(0, 3);
  const nameParts = (data.personalInfo.fullName || "Robert Smith").trim().split(/\s+/);
  const firstName = nameParts.slice(0, -1).join(" ") || nameParts[0] || "Robert";
  const lastName = nameParts.length > 1 ? nameParts[nameParts.length - 1] : "Smith";

  return (
    <article
      className="mx-auto aspect-[0.707/1] w-full max-w-[760px] overflow-hidden rounded-sm border border-[#d7d8d8] bg-[#f4f4f2] p-5 sm:p-8 text-[#2e3438]"
      style={{
        ...getResumeStyle(data, "3d-template"),
        boxShadow: "0 22px 38px rgba(30, 34, 38, 0.22), inset 0 0 0 1px rgba(255,255,255,0.75)"
      }}
    >
      <div className="grid h-full grid-cols-[215px_1fr] gap-8">
        <aside className="relative pt-3">
          <div className="relative mx-auto mb-7 h-[150px] w-[150px]">
            <span className="absolute -left-5 top-7 h-[88px] w-12 rounded-l-full border border-[#b7bcc0]" />
            <span className="absolute -right-5 top-7 h-[88px] w-12 rounded-r-full border border-[#b7bcc0]" />
            <span className="absolute inset-0 rounded-full border border-[#b7bcc0] bg-[#e9e9e7] shadow-[10px_10px_0_rgba(36,41,45,0.08)]" />
            <span className="absolute inset-[10px] rounded-full border border-white bg-[#dfe2e3]" />
            <ProfilePhoto src={data.personalInfo.photo} className="absolute inset-[20px] h-[110px] w-[110px] rounded-full border-2 border-white shadow-md" />
            {!data.personalInfo.photo ? (
              <span className="absolute inset-[20px] flex items-center justify-center rounded-full border-2 border-white bg-[#cbd1d4] text-4xl font-bold text-white shadow-md">
                {(firstName[0] || "R").toUpperCase()}
              </span>
            ) : null}
          </div>

          <section className="mt-2">
            <ThreeDTemplateHeading>About Me</ThreeDTemplateHeading>
            <p className="mt-3 text-[9.5px] leading-4 text-[#6f767c]">
              {data.summary || "Lorem ipsum is simply dummy text of the printing and typesetting industry. Build a short profile here to introduce your strengths and career focus."}
            </p>
          </section>

          <section className="mt-7">
            <ThreeDTemplateHeading>Contact Info</ThreeDTemplateHeading>
            <div className="mt-3 space-y-2.5">
              {contact.map((item, index) => {
                const Icon = index === 0 ? MessageCircle : index === 1 ? Mail : Globe;
                return (
                  <p key={item} className="flex min-w-0 items-center gap-2 text-[9px] text-[#5f676d]">
                    <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#2b3136] text-white shadow-sm">
                      <Icon className="h-2.5 w-2.5" />
                    </span>
                    <span className="truncate">{item}</span>
                  </p>
                );
              })}
            </div>
          </section>

          <section className="mt-7">
            <ThreeDTemplateHeading>Pro Skill</ThreeDTemplateHeading>
            <div className="mt-3 space-y-2.5">
              {skills.map((skill, index) => (
                <div key={skill}>
                  <p className="text-[8.5px] font-bold uppercase text-[#5c646a]">{skill}</p>
                  <div className="mt-1 h-[3px] bg-[#c3c6c8] shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]">
                    <span className="block h-full bg-[#24292d]" style={{ width: skillWidths[index] ?? "76%" }} />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="mt-7">
            <ThreeDTemplateHeading>References</ThreeDTemplateHeading>
            <div className="mt-3 space-y-2 text-[9px] leading-4 text-[#5f676d]">
              {fallbackReferences.map((item) => (
                <div key={item.id}>
                  <p className="font-extrabold uppercase text-[#24292d]">{item.name || "Reference Name"}</p>
                  <p>{item.relation || "Company Name"}</p>
                  <p>{item.contact || "P: 000.1234.5678"}</p>
                </div>
              ))}
            </div>
          </section>
        </aside>

        <main className="pt-9">
          <header className="relative mb-9 ml-1 h-[82px]">
            <span className="absolute -left-8 top-4 h-12 w-8 border-y border-l border-[#b8bdc1]" />
            <span className="absolute -left-4 top-4 h-12 w-8 border-y border-l border-[#b8bdc1]" />
            <div className="absolute inset-y-0 left-2 right-0 flex flex-col justify-center bg-[#222b31] px-10 text-white shadow-[8px_8px_0_rgba(36,41,45,0.10)]">
              <h1 className="text-[30px] font-extrabold uppercase leading-none tracking-[0.06em]">
                {firstName} <span className="font-light text-white/75">{lastName}</span>
              </h1>
              <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-white/65">
                {data.personalInfo.headline || "Graphics Designer"}
              </p>
              <span className="absolute right-5 top-1/2 h-px w-12 bg-white/25" />
            </div>
          </header>

          <section>
            <ThreeDTemplateHeading>Work Experience</ThreeDTemplateHeading>
            <div className="mt-4 space-y-4">
              {(experiences.length ? experiences : [
                { id: "exp-1", role: "Enter Your Job Position / Title", company: "Company Name Here", startDate: "2014", endDate: "2016", bullets: ["Lorem ipsum dolor sit amet, consectetur adipiscing elit. Add concise achievement bullets that describe your impact."] },
                { id: "exp-2", role: "Enter Your Job Position / Title", company: "Company Name Here", startDate: "2014", endDate: "2016", bullets: ["Lorem ipsum dolor sit amet, consectetur adipiscing elit. Add concise achievement bullets that describe your impact."] },
                { id: "exp-3", role: "Enter Your Job Position / Title", company: "Company Name Here", startDate: "2014", endDate: "2016", bullets: ["Lorem ipsum dolor sit amet, consectetur adipiscing elit. Add concise achievement bullets that describe your impact."] }
              ]).map((item) => (
                <ThreeDTemplateTimelineItem
                  key={item.id}
                  date={[item.startDate, item.current ? "Present" : item.endDate].filter(Boolean).join(" - ")}
                  title={item.role || "Enter Your Job Position / Title"}
                  subtitle={item.company || "Company Name Here"}
                >
                  <p>{item.bullets.filter(Boolean).slice(0, 2).join(" ") || "Add impact-focused achievement bullets."}</p>
                </ThreeDTemplateTimelineItem>
              ))}
            </div>
          </section>

          <section className="mt-8">
            <ThreeDTemplateHeading>Education</ThreeDTemplateHeading>
            <div className="mt-4 space-y-4">
              {(education.length ? education : [
                { id: "edu-1", degree: "University / Institution Name", school: "Lorem ipsum dolor sit amet", startDate: "2014", endDate: "2016" },
                { id: "edu-2", degree: "University / Institution Name", school: "Lorem ipsum dolor sit amet", startDate: "2014", endDate: "2016" }
              ]).map((item) => (
                <ThreeDTemplateTimelineItem
                  key={item.id}
                  date={[item.startDate, item.endDate].filter(Boolean).join(" - ")}
                  title={item.degree || "University / Institution Name"}
                  subtitle={item.school || "Lorem ipsum dolor sit amet"}
                >
                  <p>{[item.location, item.endDate].filter(Boolean).join(" | ") || "Consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore."}</p>
                </ThreeDTemplateTimelineItem>
              ))}
            </div>
          </section>
        </main>
      </div>
    </article>
  );
}

function PremiumCircleIcon({
  icon: Icon,
  accent,
  inverse = false
}: {
  icon: ResumeIcon;
  accent: string;
  inverse?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full",
        inverse ? "bg-white text-[#2f2f2f]" : "text-white"
      )}
      style={inverse ? undefined : { backgroundColor: accent }}
    >
      <Icon className="h-4 w-4" />
    </span>
  );
}

function PremiumSkillBars({ data, accent }: { data: ResumeData; accent: string }) {
  const skills = (data.skills.length ? data.skills : ["Adobe Photoshop", "Microsoft Word", "HTML-S/CSS-3", "Adobe Illustrator", "Microsoft Powerpoint"]).slice(0, 6);
  const widths = ["78%", "76%", "75%", "76%", "75%", "68%"];

  return (
    <div className="grid grid-cols-2 gap-x-8 gap-y-3 text-[10px] font-bold">
      {skills.map((skill, index) => (
        <div key={skill} className="grid grid-cols-[1fr_78px] items-center gap-3">
          <span className="text-[#2d2f32]">{skill}</span>
          <span className="h-1.5 rounded-full bg-[#d7d7d7]">
            <span className="block h-full rounded-full" style={{ width: widths[index] ?? "72%", backgroundColor: accent }} />
          </span>
        </div>
      ))}
    </div>
  );
}

function PremiumBaxterPreview({ data }: { data: ResumeData }) {
  const accent = "#f5b000";
  const contact = [
    data.personalInfo.phone || "+1-718-310-5588",
    data.personalInfo.website || data.personalInfo.email || "www.yourwebsite.com",
    data.personalInfo.location || "769 Prudence Street Lincoln Park, MI 48146"
  ];
  const references = (data.references.length ? data.references : [
    { id: "ref-1", name: "DARWIN B. MAGANA", relation: "2813 Shobe Lane Mancos, CO.", contact: "Tel: +1-970-533-3393" },
    { id: "ref-2", name: "ROBERT J. BELVIN", relation: "2119 Fairfax Drive Newark, NJ.", contact: "Tel: +1-908-987-5103" }
  ]).slice(0, 2);
  const education = (data.education.length ? data.education : [
    { id: "edu-1", school: "STANFORD UNIVERSITY", degree: "MASTER DEGREE GRADUATE", startDate: "2011", endDate: "2013" },
    { id: "edu-2", school: "UNIVERSITY OF CHICAGO", degree: "BACHELOR DEGREE GRADUATE", startDate: "2007", endDate: "2010" }
  ]).slice(0, 2);
  const experience = (data.experience.length ? data.experience : [
    { id: "exp-1", role: "SENIOR WEB DESIGNER", company: "Creative Agency", location: "Chicago", startDate: "2020", endDate: "Present", bullets: ["Lorem Ipsum has been the industry's standard dummy text ever since the 1500s."] },
    { id: "exp-2", role: "GRAPHIC DESIGNER", company: "Creative Market", location: "Chicago", startDate: "2015", endDate: "2020", bullets: ["Lorem Ipsum has been the industry's standard dummy text ever since the 1500s."] },
    { id: "exp-3", role: "MARKETING MANAGER", company: "Manufacturing Agency", location: "NJ", startDate: "2013", endDate: "2015", bullets: ["Lorem Ipsum has been the industry's standard dummy text ever since the 1500s."] }
  ]).slice(0, 3);
  const nameParts = (data.personalInfo.fullName || "BRIAN R. BAXTER").split(/\s+/);
  const lastName = nameParts.pop() || "BAXTER";
  const firstName = nameParts.join(" ") || "BRIAN R.";

  return (
    <article className="relative mx-auto grid aspect-[0.707/1] w-full max-w-[760px] overflow-hidden rounded-sm border bg-white text-[#2e2f32] shadow-sm" style={getResumeStyle(data, "premium-baxter")}>
      <div className="absolute left-0 top-0 h-[255px] w-[290px] bg-[#f5b000]" />
      <div className="absolute left-[72px] top-[94px] h-[315px] w-[230px] rotate-45 bg-[#303030]" />
      <div className="absolute bottom-0 right-0 h-20 w-20 bg-[#f5b000] [clip-path:polygon(100%_0,100%_100%,0_100%)]" />
      <aside className="relative z-10 bg-[#303030] px-10 pb-10 pt-20 text-white [grid-column:1] w-[292px]">
        <div className="relative mx-auto mb-12 h-[165px] w-[165px] overflow-hidden rounded-full border-[8px] border-white bg-slate-200">
          <ProfilePhoto src={data.personalInfo.photo} className="h-full w-full rounded-full grayscale" />
          {!data.personalInfo.photo ? <span className="flex h-full w-full items-center justify-center text-5xl font-bold text-[#303030]">{firstName[0]}</span> : null}
        </div>
        <div className="absolute left-[44px] top-[278px] bottom-0 w-px bg-white/20" />
        {[
          { title: "CONTACT ME", icon: UserRound },
          { title: "REFERENCES", icon: BadgeCheck },
          { title: "EDUCATION", icon: GraduationCap }
        ].map((section, sectionIndex) => (
          <section key={section.title} className={cn("relative", sectionIndex ? "mt-10" : "")}>
            <span className="absolute -left-[2px] top-1 h-8 w-2 rounded-full" style={{ backgroundColor: accent }} />
            <h2 className="mb-6 ml-8 flex items-center gap-3 text-[22px] font-extrabold uppercase">
              <PremiumCircleIcon icon={section.icon} accent={accent} inverse />
              {section.title}
            </h2>
            {sectionIndex === 0 ? (
              <div className="ml-10 space-y-4 text-[12px] leading-4 text-white/90">
                {contact.map((item) => (
                  <p key={item} className="relative">
                    <span className="absolute -left-[45px] top-1 h-2.5 w-2.5 rounded-full" style={{ backgroundColor: accent }} />
                    {item}
                  </p>
                ))}
              </div>
            ) : sectionIndex === 1 ? (
              <div className="ml-8 space-y-7 border-y border-dashed border-white/60 py-7 text-[12px] leading-5">
                {references.map((item) => (
                  <div key={item.id}>
                    <p className="text-[14px] font-extrabold">{item.name}</p>
                    <p className="mt-3 text-white/85">{item.relation}</p>
                    <p className="text-white/85">{item.contact}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="ml-8 space-y-7 text-[12px] leading-5">
                {education.map((item) => (
                  <div key={item.id}>
                    <p className="text-[14px] font-extrabold">{item.school}</p>
                    <p className="mt-2 text-white/85">{item.degree}</p>
                    <p className="text-white/85">{[item.startDate, item.endDate].filter(Boolean).join(" - ")}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        ))}
      </aside>
      <main className="relative z-10 ml-[292px] px-16 pb-10 pt-[118px]">
        <div className="absolute left-10 top-0 bottom-0 w-px bg-[#303030]" />
        <div className="absolute left-6 top-[112px] h-[88px] w-2 rounded-full" style={{ backgroundColor: accent }} />
        <header className="-mx-16 mb-16 bg-[#f0f0f0] px-20 py-10">
          <h1 className="text-[33px] font-extrabold uppercase leading-none">
            {firstName} <span style={{ color: accent }}>{lastName}</span>
          </h1>
          <p className="mt-3 text-[16px] uppercase tracking-[0.18em] text-[#3d3d3d]">{data.personalInfo.headline || "GRAPHIC & WEB DESIGNER"}</p>
        </header>
        <section>
          <h2 className="flex items-center gap-3 text-[22px] font-extrabold uppercase"><PremiumCircleIcon icon={GraduationCap} accent={accent} />ABOUT ME</h2>
          <p className="mt-7 text-[13px] leading-6 text-[#444]">{data.summary || "Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s."}</p>
        </section>
        <section className="mt-16">
          <h2 className="flex items-center gap-3 text-[22px] font-extrabold uppercase"><PremiumCircleIcon icon={Briefcase} accent={accent} />JOB EXPERIENCE</h2>
          <div className="mt-8 space-y-8">
            {experience.map((item) => (
              <div key={item.id}>
                <div className="flex justify-between gap-4">
                  <div>
                    <p className="text-[15px] font-extrabold uppercase">{item.role}</p>
                    <p className="text-[13px] italic">{[item.company, item.location].filter(Boolean).join(" / ")}</p>
                  </div>
                  <p className="text-[12px] font-bold">{[item.startDate, item.current ? "Present" : item.endDate].filter(Boolean).join(" -")}</p>
                </div>
                <p className="mt-4 text-[11px] leading-5 text-[#444]">{item.bullets.filter(Boolean).slice(0, 1).join(" ")}</p>
              </div>
            ))}
          </div>
        </section>
        <section className="mt-16">
          <h2 className="mb-7 flex items-center gap-3 text-[22px] font-extrabold uppercase"><PremiumCircleIcon icon={Sparkles} accent={accent} />SKILLS</h2>
          <PremiumSkillBars data={data} accent={accent} />
        </section>
      </main>
    </article>
  );
}

function PremiumTaylorPreview({ data, variant }: { data: ResumeData; variant: "mono" | "teal" }) {
  const teal = variant === "teal";
  const accent = teal ? "#08a99f" : "#2f2f2f";
  const sidebarDark = !teal;
  const experience = (data.experience.length ? data.experience : [
    { id: "exp-1", role: "SENIOR WEB DESIGNER", company: "Creative Agency", location: "Chicago", startDate: "2020", endDate: "Present", bullets: ["Lorem Ipsum has been the industry's standard dummy text ever since 1500s."] },
    { id: "exp-2", role: "GRAPHIC DESIGNER", company: "Creative Market", location: "Chicago", startDate: "2015", endDate: "2020", bullets: ["Lorem Ipsum has been the industry's standard dummy text ever since 1500s."] },
    { id: "exp-3", role: "MARKETING MANAGER", company: "Manufacturing Agency", location: "NJ", startDate: "2013", endDate: "2015", bullets: ["Lorem Ipsum has been the industry's standard dummy text ever since 1500s."] }
  ]).slice(0, 3);
  const education = (data.education.length ? data.education : [
    { id: "edu-1", school: "STANFORD UNIVERSITY", degree: "MASTER DEGREE GRADUATE", startDate: "2011", endDate: "2013" },
    { id: "edu-2", school: "UNIVERSITY OF CHICAGO", degree: "BACHELOR DEGREE GRADUATE", startDate: "2007", endDate: "2010" }
  ]).slice(0, 2);
  const references = (data.references.length ? data.references : [
    { id: "ref-1", name: "DARWIN B. MAGANA", relation: "2813 Shobe Lane Mancos, CO.", contact: "Tel: +1-970-533-3393" },
    { id: "ref-2", name: "ROBERT J. BELVIN", relation: "2119 Fairfax Drive Newark, NJ.", contact: "Tel: +1-908-987-5103" }
  ]).slice(0, 2);
  const languages = (data.languages.length ? data.languages : [
    { id: "lang-en", name: "ENGLISH", proficiency: "Fluent" },
    { id: "lang-es", name: "SPANISH", proficiency: "Professional working" },
    { id: "lang-fr", name: "FRENCH", proficiency: "Conversational" },
    { id: "lang-de", name: "GERMAN", proficiency: "Basic" }
  ]).slice(0, 4);
  const hobbies = (data.hobbies.length ? data.hobbies : ["READING BOOKS", "TRAVELING", "PLAYING CHESS"]).slice(0, 3);

  return (
    <article className={cn("relative mx-auto aspect-[0.707/1] w-full max-w-[760px] overflow-hidden bg-white text-[#2f3033] shadow-sm", teal ? "border-[12px] border-[#08a99f] p-3" : "border")} style={getResumeStyle(data, teal ? "premium-taylor-teal" : "premium-taylor-mono")}>
      <div className={cn("grid h-full", teal ? "grid-cols-[285px_1fr]" : "grid-cols-[285px_1fr]")}>
        <aside className={cn("relative px-10 py-12", sidebarDark ? "bg-[#303030] text-white" : "bg-[#dcefed] text-[#2f3033]")}>
          {sidebarDark ? <div className="absolute bottom-[688px] left-0 right-0 h-[112px] rounded-b-[150px] bg-[#efefef]" /> : null}
          <header className={cn("relative z-10 text-center", sidebarDark ? "text-white" : "")}>
            <h1 className="text-[31px] font-extrabold uppercase leading-none">{data.personalInfo.fullName || "NOEL TAYLOR"}</h1>
            <p className="mt-2 text-[14px] uppercase tracking-[0.2em] opacity-90">{data.personalInfo.headline || "GRAPHIC & WEB DESIGNER"}</p>
          </header>
          <div className="relative z-10 mx-auto mt-7 h-[190px] w-[190px] overflow-hidden rounded-full border-[9px] border-white bg-slate-100">
            <ProfilePhoto src={data.personalInfo.photo} className="h-full w-full rounded-full" />
            {!data.personalInfo.photo ? <span className="flex h-full w-full items-center justify-center text-5xl font-bold text-[#303030]">N</span> : null}
          </div>
          <section className={cn("relative z-10", teal ? "mt-10 text-center" : "mt-12")}>
            <h2 className={cn("flex items-center gap-3 text-[21px] font-extrabold uppercase", teal && "justify-center")}>
              <PremiumCircleIcon icon={UserRound} accent={accent} />
              CONTACT ME
            </h2>
            <div className={cn("mt-5 space-y-1 text-[12px] leading-4", teal ? "text-center" : "pl-2")}>
              <p>{data.personalInfo.phone || "+1-718-310-5588"}</p>
              <p>{data.personalInfo.website || data.personalInfo.email || "www.yourwebsite.com"}</p>
              <p>{data.personalInfo.location || "769 PrudenceLincoln Park, MI"}</p>
            </div>
          </section>
          <div className={cn("my-8 h-px", sidebarDark ? "hidden" : "bg-[#2f3033]")} />
          <section className={cn("relative z-10", sidebarDark ? "mt-10 rounded-t-full bg-[#303030] pt-16" : "text-center")}>
            <h2 className={cn("flex items-center gap-3 text-[21px] font-extrabold uppercase", teal && "justify-center")}>
              <PremiumCircleIcon icon={GraduationCap} accent={accent} inverse={sidebarDark} />
              EDUCATION
            </h2>
            <div className="mt-5 space-y-5 text-[12px] leading-5">
              {education.map((item) => (
                <div key={item.id}>
                  <p className="text-[14px] font-extrabold">{item.school}</p>
                  <p>{item.degree}</p>
                  <p>{[item.startDate, item.endDate].filter(Boolean).join(" - ")}</p>
                </div>
              ))}
            </div>
          </section>
          <div className={cn("my-8 h-px", sidebarDark ? "hidden" : "bg-[#2f3033]")} />
          <section className={cn("relative z-10 mt-8", teal && "text-center")}>
            <h2 className={cn("flex items-center gap-3 text-[21px] font-extrabold uppercase", teal && "justify-center")}>
              <PremiumCircleIcon icon={BadgeCheck} accent={accent} inverse={sidebarDark} />
              REFERENCES
            </h2>
            <div className="mt-5 space-y-5 text-[12px] leading-5">
              {references.map((item) => (
                <div key={item.id}>
                  <p className="text-[14px] font-extrabold">{item.name}</p>
                  <p>{item.relation}</p>
                  <p>{item.contact}</p>
                </div>
              ))}
            </div>
          </section>
        </aside>
        <main className={cn("px-14 py-14", teal && "border-l-2 border-[#2f3033]")}>
          <section>
            <h2 className="flex items-center gap-4 text-[22px] font-extrabold uppercase"><PremiumCircleIcon icon={UserRound} accent={accent} />ABOUT ME</h2>
            <p className="mt-7 text-[13px] leading-6 text-[#444]">{data.summary || "Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type."}</p>
          </section>
          {teal ? <div className="my-9 h-px bg-[#2f3033]" /> : null}
          <section className={teal ? "" : "mt-16"}>
            <h2 className="flex items-center gap-4 text-[22px] font-extrabold uppercase"><PremiumCircleIcon icon={Briefcase} accent={accent} />JOB EXPERIENCE</h2>
            <div className="mt-8 space-y-8">
              {experience.map((item) => (
                <div key={item.id}>
                  <div className="flex justify-between gap-4">
                    <div>
                      <p className="text-[14px] font-extrabold uppercase">{item.role}</p>
                      <p className="text-[13px] italic">{[item.company, item.location].filter(Boolean).join(" / ")}</p>
                    </div>
                    <p className="text-[12px] font-bold">{[item.startDate, item.current ? "Present" : item.endDate].filter(Boolean).join(" -")}</p>
                  </div>
                  <p className="mt-4 text-[11px] leading-5 text-[#444]">{item.bullets.filter(Boolean).slice(0, 1).join(" ")}</p>
                </div>
              ))}
            </div>
          </section>
          <div className="my-10 h-px bg-[#2f3033]" />
          <section>
            <h2 className="mb-7 flex items-center gap-4 text-[22px] font-extrabold uppercase"><PremiumCircleIcon icon={Sparkles} accent={accent} />SKILLS</h2>
            <PremiumSkillBars data={data} accent={accent} />
          </section>
          <div className="my-10 h-px bg-[#2f3033]" />
          <section className="grid grid-cols-2 gap-10">
            <div>
              <h2 className="mb-5 flex items-center gap-4 text-[22px] font-extrabold uppercase"><PremiumCircleIcon icon={Languages} accent={accent} />LANGUAGE</h2>
              <SmartLanguageList data={data} languages={languages} compact />
            </div>
            <div>
              <h2 className="mb-5 flex items-center gap-4 text-[22px] font-extrabold uppercase"><PremiumCircleIcon icon={Heart} accent={accent} />HOBBIES</h2>
              <div className="space-y-3 text-[12px] font-bold">
                {hobbies.map((item) => <p key={item}><span style={{ color: accent }}>●</span> {item}</p>)}
              </div>
            </div>
          </section>
        </main>
      </div>
    </article>
  );
}

function UaeGulfPreview({ data }: { data: ResumeData }) {
  const accent = getAccentColor(data);
  const details = [
    data.personalDetails?.nationality && ["Nationality", data.personalDetails.nationality],
    data.personalDetails?.visaStatus && ["Visa status", data.personalDetails.visaStatus],
    data.personalDetails?.drivingLicense && ["Driving license", data.personalDetails.drivingLicense],
    data.personalDetails?.passportNo && ["Passport", data.personalDetails.passportNo],
    data.personalDetails?.emiratesId && ["Emirates ID", data.personalDetails.emiratesId]
  ].filter(Boolean) as Array<[string, string]>;
  const languages = data.languages.length ? data.languages : [
    { id: "lang-en", name: "English", proficiency: "Professional" },
    { id: "lang-ar", name: "Arabic", proficiency: "Basic" }
  ];

  return (
    <article className="mx-auto grid aspect-[0.707/1] w-full max-w-[760px] grid-cols-[250px_1fr] overflow-hidden rounded-lg border bg-white text-slate-950 shadow-sm" style={getResumeStyle(data, "uae-gulf")}>
      <aside className="relative flex flex-col bg-[#0b2f2a] px-7 py-8 text-white">
        <div className="absolute inset-x-0 top-0 h-2" style={{ backgroundColor: accent }} />
        <div className="flex items-center gap-3">
          <ProfilePhoto src={data.personalInfo.photo} className="h-24 w-24 border border-white/20" />
          {!data.personalInfo.photo ? (
            <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-md border border-white/20 bg-white/10 text-2xl font-bold">
              {(data.personalInfo.fullName || "CV").slice(0, 1)}
            </div>
          ) : null}
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-normal text-white/60">CV</p>
            <h1 className="mt-1 text-[24px] font-bold uppercase leading-none">{data.personalInfo.fullName || "Candidate Name"}</h1>
          </div>
        </div>

        <section className="mt-8">
          <SectionHeading data={data} title="Contact" icon={MessageCircle} inverse className="border-b border-white/20 pb-2" />
          <div className="mt-3">
            <ContactItems data={data} inverse compact />
          </div>
        </section>

        <section className="mt-7">
          <SectionHeading data={data} title="Details" icon={UserRound} inverse className="border-b border-white/20 pb-2" />
          <div className="mt-3 space-y-2 text-[12px] leading-5 text-white/85">
            {(details.length ? details : [["Nationality", "Add nationality"], ["Visa status", "Add visa status"], ["Driving license", "UAE / GCC license"]]).map(([label, value]) => (
              <p key={label}>
                <span className="block text-[10px] font-semibold uppercase tracking-normal text-white/50">{label}</span>
                {value}
              </p>
            ))}
          </div>
        </section>

        <section className="mt-7">
          <SectionHeading data={data} title="Languages" icon={Languages} inverse className="border-b border-white/20 pb-2" />
          <div className="mt-3 space-y-2 text-[12px] text-white/85">
            <SmartLanguageList data={data} languages={languages.slice(0, 4)} inverse compact />
          </div>
        </section>

        <section className="mt-7">
          <SectionHeading data={data} title="Core Skills" icon={Sparkles} inverse className="border-b border-white/20 pb-2" />
          <div className="mt-3 flex flex-wrap gap-1.5">
            {(data.skills.length ? data.skills : ["Customer Service", "Operations", "MS Office", "Communication"]).slice(0, 10).map((skill) => (
              <span key={skill} className="rounded-sm bg-white/10 px-2 py-1 text-[10px] text-white/85">
                {skill}
              </span>
            ))}
          </div>
        </section>
      </aside>

      <main className="px-5 py-6 sm:px-9 sm:py-8">
        <header className="border-b pb-5" style={{ borderColor: `${accent}55` }}>
          <p className="text-sm font-semibold uppercase tracking-normal" style={{ color: accent }}>
            {data.personalInfo.headline || "Target Role"}
          </p>
          <p className="mt-3 text-sm leading-6 text-slate-700" style={{ color: getTextColor(data) }}>
            {data.summary || "A concise UAE-ready professional profile will appear here."}
          </p>
        </header>

        <section className="mt-6">
          <SectionHeading data={data} title="UAE / GCC Experience" icon={Briefcase} />
          <div className="mt-3 space-y-4">
            {(data.experience.length ? data.experience : [
              { id: "exp", role: "Target Role", company: "Company", location: "Dubai, UAE", startDate: "2024", bullets: ["Add achievement bullets that match UAE employer expectations."] }
            ]).slice(0, 3).map((item) => (
              <div key={item.id} className="relative pl-5">
                <span className="absolute left-0 top-1.5 h-2.5 w-2.5 rounded-full" style={{ backgroundColor: accent }} />
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{item.role || "Role"}</h3>
                    <p className="text-xs font-semibold text-slate-600">{[item.company || "Company", item.location].filter(Boolean).join(" | ")}</p>
                  </div>
                  <p className="shrink-0 text-right text-xs text-slate-500">
                    {[item.startDate, item.current ? "Present" : item.endDate].filter(Boolean).join(" - ")}
                  </p>
                </div>
                <ul className="mt-2 list-disc space-y-1 pl-4 text-sm leading-5 text-slate-700" style={{ color: getTextColor(data) }}>
                  {item.bullets.filter(Boolean).slice(0, 2).map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-6 grid grid-cols-2 gap-5">
          <EducationBlock data={data} />
          <CertificationsBlock data={data} />
          <PersonalDetailsBlock data={data} />
          <SignatureBlock data={data} />
        </section>
      </main>
    </article>
  );
}

function PoliticalPreview({ data }: { data: ResumeData }) {
  const navy = "#12284b";
  const gold = "#c9a227";
  const red = "#b42318";
  const political = data.politicalProfile ?? { activities: [] };
  const identityDetails = [
    political.fathersName && ["Father's Name", political.fathersName],
    political.mothersName && ["Mother's Name", political.mothersName],
    political.district && ["District", political.district],
    political.upazila && ["Upazila", political.upazila],
    political.union && ["Union", political.union],
    political.postOffice && ["Post Office", political.postOffice],
    political.village && ["Village", political.village],
    political.presentAddress && ["Present Address", political.presentAddress],
    political.partyOrOrganisation && ["Party / Organisation", political.partyOrOrganisation],
    political.constituency && ["Constituency", political.constituency],
    political.currentPosition && ["Current Position", political.currentPosition]
  ].filter(Boolean) as Array<[string, string]>;
  const politicalActivities = political.activities?.length
    ? political.activities
    : [
        {
          id: "activity-1",
          title: "Founding Member",
          organisation: "Diaspora / Community Alliance",
          description: "Add party, alliance, or community organisation roles and leadership responsibilities."
        },
        {
          id: "activity-2",
          title: "Social Worker & Community Leader",
          description: "Dedicated to social welfare activities, expatriate rights, and youth leadership development."
        },
        {
          id: "activity-3",
          title: "Movement Supporter & Activist",
          description: "Actively supported democratic reform and national change, contributing to a vision for justice and political reform."
        }
      ];
  const policyAreas = data.skills.length
    ? data.skills
    : ["Public Policy", "Community Outreach", "Campaign Strategy", "Public Speaking", "Fundraising", "Constituent Services"];
  const experience = data.experience.length
    ? data.experience
    : [
        {
          id: "political-exp",
          role: "Candidate / Public Office",
          company: "Party / Constituency",
          location: "City, Region",
          startDate: "2024",
          current: true,
          bullets: [
            "Add campaign, elected-office, party, or community leadership achievements with measurable public impact.",
            "Highlight policies delivered, people served, funds raised, or votes and support earned."
          ]
        }
      ];

  return (
    <article
      className="mx-auto aspect-[0.707/1] w-full max-w-[760px] overflow-hidden rounded-lg border bg-white text-slate-950 shadow-sm"
      style={getResumeStyle(data, "political")}
    >
      <div className="flex h-2">
        <span className="flex-1" style={{ backgroundColor: navy }} />
        <span className="flex-1" style={{ backgroundColor: gold }} />
        <span className="flex-1" style={{ backgroundColor: red }} />
      </div>

      <header className="px-5 pb-6 pt-6 sm:px-9 sm:pt-8 text-white" style={{ backgroundColor: navy }}>
        <div className="flex items-start gap-5">
          {data.personalInfo.photo ? (
            <ProfilePhoto src={data.personalInfo.photo} className="h-28 w-28 shrink-0 border-2 border-white/70" />
          ) : (
            <div className="flex h-28 w-28 shrink-0 items-center justify-center border-2 border-white/40 bg-white/10 text-3xl font-bold">
              {(data.personalInfo.fullName || "P").slice(0, 1)}
            </div>
          )}
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.22em]" style={{ color: gold }}>
              <Landmark className="h-3.5 w-3.5" />
              NCP Diaspora Political — Standard Version
            </p>
            <h1 className="mt-2 font-serif text-4xl font-bold uppercase leading-none">
              {data.personalInfo.fullName || "Candidate Name"}
            </h1>
            <p className="mt-2 text-sm font-semibold uppercase tracking-wide text-white/85">
              {political.currentPosition || data.personalInfo.headline || "Candidate / Elected Official / Public Leader"}
            </p>
            {political.applyingPosition ? <p className="mt-1 text-sm font-semibold text-white/90">Applying for: {political.applyingPosition}</p> : null}
            <div className="mt-3">
              <ContactItems data={data} inverse compact />
            </div>
          </div>
        </div>
      </header>

      <div className="grid gap-7 px-5 sm:px-9 py-7 sm:grid-cols-[1fr_210px]">
        <main>
          <section>
            <SectionHeading data={data} title="Personal Statement" icon={Flag} className="border-b-2 pb-2" />
            <p className="mt-3 text-sm leading-6 text-slate-700" style={{ color: getTextColor(data) }}>
              {political.personalStatement ||
                data.summary ||
                "As a socially conscious public leader, I am devoted to advocating for justice, community welfare, and democratic reform. My commitment to grassroots leadership continues to drive my political and social engagement at home and abroad."}
            </p>
          </section>

          <section className="mt-6">
            <SectionHeading data={data} title="Professional Experience" icon={Briefcase} className="border-b-2 pb-2" />
            <div className="mt-3 space-y-4">
              {experience.slice(0, 3).map((item) => (
                <div key={item.id} className="relative border-l-2 pl-4" style={{ borderColor: gold }}>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">{item.role || "Role / Office"}</h3>
                      <p className="text-xs font-semibold" style={{ color: red }}>
                        {[item.company || "Party / Organisation", item.location].filter(Boolean).join(" | ")}
                      </p>
                    </div>
                    <p className="shrink-0 text-right text-xs font-semibold text-slate-500">
                      {[item.startDate, item.current ? "Present" : item.endDate].filter(Boolean).join(" - ")}
                    </p>
                  </div>
                  <ul className="mt-2 list-disc space-y-1 pl-4 text-sm leading-5 text-slate-700" style={{ color: getTextColor(data) }}>
                    {item.bullets.filter(Boolean).slice(0, 3).map((bullet) => (
                      <li key={bullet}>{bullet}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <section className="mt-6">
            <SectionHeading data={data} title="Political & Social Activities" icon={Landmark} className="border-b-2 pb-2" />
            <div className="mt-3 space-y-3">
              {politicalActivities.slice(0, 5).map((activity) => (
                <div key={activity.id}>
                  <div className="flex items-start justify-between gap-4">
                    <p className="text-sm font-bold text-slate-900">
                      {activity.title}
                      {activity.organisation ? <span className="font-semibold" style={{ color: red }}> — {activity.organisation}</span> : null}
                    </p>
                    {activity.period ? <p className="shrink-0 text-right text-xs font-semibold text-slate-500">{activity.period}</p> : null}
                  </div>
                  {activity.description ? (
                    <p className="mt-1 text-sm leading-5 text-slate-700" style={{ color: getTextColor(data) }}>{activity.description}</p>
                  ) : null}
                </div>
              ))}
            </div>
          </section>

          {data.projects.length ? (
            <section className="mt-6">
              <SectionHeading data={data} title="Key Initiatives" icon={Sparkles} className="border-b-2 pb-2" />
              <div className="mt-3 space-y-3">
                {data.projects.slice(0, 3).map((project) => (
                  <div key={project.id}>
                    <p className="text-sm font-bold text-slate-900">{project.name}</p>
                    <p className="text-sm leading-5 text-slate-700" style={{ color: getTextColor(data) }}>{project.description}</p>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          <div className="mt-6 space-y-5">
            <CustomSectionsBlock data={data} />
          </div>
        </main>

        <aside className="space-y-6 border-slate-200 sm:border-l sm:pl-5">
          {identityDetails.length ? (
            <section>
              <SectionHeading data={data} title="Personal Details" icon={UserRound} />
              <div className="mt-3 space-y-2 text-xs leading-5">
                {identityDetails.map(([label, value]) => (
                  <p key={label}>
                    <span className="block font-bold uppercase tracking-wide text-slate-500">{label}</span>
                    <span className="text-sm text-slate-800">{value}</span>
                  </p>
                ))}
              </div>
            </section>
          ) : null}

          <section>
            <SectionHeading data={data} title="Policy Areas" icon={Flag} />
            <div className="mt-3 flex flex-wrap gap-1.5">
              {policyAreas.slice(0, 10).map((skill) => (
                <span key={skill} className="rounded-sm px-2 py-1 text-[10px] font-semibold text-white" style={{ backgroundColor: navy }}>
                  {skill}
                </span>
              ))}
            </div>
          </section>

          {data.education.length ? (
            <div>
              <SectionHeading data={data} title="Educational Background" icon={GraduationCap} />
              <div className="mt-2 space-y-2 text-sm">
                {data.education.map((item) => (
                  <div key={item.id}>
                    <p className="font-semibold" style={{ color: getTextColor(data) }}>{item.degree || "Degree"}{item.showResult && item.result ? ` — Result: ${item.result}${item.resultTotal ? ` / ${item.resultTotal}` : ""}` : ""}</p>
                    <p className="text-slate-600" style={{ color: getTextColor(data) }}>
                      {[item.school || "School", item.endDate].filter(Boolean).join(" – ")}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
          <CertificationsBlock data={data} />

          {data.languages.length ? (
            <div>
              <SectionHeading data={data} title="Languages" icon={Languages} />
              <div className="mt-2 text-sm text-slate-700" style={{ color: getTextColor(data) }}>
                <SmartLanguageList data={data} compact />
              </div>
            </div>
          ) : null}

          <PersonalDetailsBlock data={data} />

          {data.references.length ? (
            <section>
              <SectionHeading data={data} title="References" icon={Users} />
              <div className="mt-2 space-y-2 text-sm">
                {data.references.slice(0, 3).map((reference) => (
                  <div key={reference.id}>
                    <p className="font-semibold text-slate-900">{reference.name}</p>
                    <p className="text-xs text-slate-600">{[reference.relation, reference.contact].filter(Boolean).join(" | ")}</p>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          <SignatureBlock data={data} />
        </aside>
      </div>
    </article>
  );
}

function NcpPoliticalPreview({ data }: { data: ResumeData }) {
  const green = "#006a4e";
  const red = "#f42a41";
  const political = data.politicalProfile ?? { activities: [] };
  const identityDetails = [
    political.fathersName && ["Father's Name", political.fathersName],
    political.mothersName && ["Mother's Name", political.mothersName],
    political.district && ["District", political.district],
    political.upazila && ["Upazila", political.upazila],
    political.union && ["Union", political.union],
    political.postOffice && ["Post Office", political.postOffice],
    political.village && ["Village", political.village],
    political.presentAddress && ["Present Address", political.presentAddress],
    political.partyOrOrganisation && ["Party / Organisation", political.partyOrOrganisation],
    political.constituency && ["Constituency", political.constituency],
    political.currentPosition && ["Current Position", political.currentPosition]
  ].filter(Boolean) as Array<[string, string]>;

  return (
    <article
      className="mx-auto aspect-[0.707/1] w-full max-w-[760px] overflow-hidden rounded-lg border bg-white text-slate-950 shadow-sm"
      style={getResumeStyle(data, "ncp-political")}
    >
      <div className="h-1.5" style={{ backgroundColor: green }} />
      <div className="px-6 py-8 sm:px-10">
        <header className="flex items-start justify-between gap-5 border-b border-slate-200 pb-6">
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.25em]" style={{ color: green }}>
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: red }} />
              NCP Diaspora Political — Minimal Version
            </p>
            <h1 className="mt-3 text-4xl font-bold leading-none tracking-tight">
              {data.personalInfo.fullName || "Candidate Name"}
            </h1>
            <p className="mt-2 text-sm font-medium text-slate-600">
              {political.currentPosition || data.personalInfo.headline || "Political Leader / Candidate"}
            </p>
            {political.applyingPosition ? <p className="mt-1 text-sm font-semibold" style={{ color: green }}>Applying for: {political.applyingPosition}</p> : null}
            <div className="mt-4">
              <ContactItems data={data} compact />
            </div>
          </div>
          {data.personalInfo.photo ? (
            <ProfilePhoto src={data.personalInfo.photo} className="h-28 w-28 shrink-0 rounded-full border border-slate-200" />
          ) : null}
        </header>

        <main className="space-y-6 pt-6">
          <section>
            <SectionHeading data={data} title="Personal Statement" icon={Flag} />
            <p className="mt-2 text-sm leading-6 text-slate-700" style={{ color: getTextColor(data) }}>
              {political.personalStatement || data.summary || "Committed to justice, accountability, and serving the people with honesty and dedication."}
            </p>
          </section>

          {political.activities?.length ? (
            <section>
              <SectionHeading data={data} title="Political & Social Activities" icon={Landmark} />
              <div className="mt-3 space-y-3">
                {political.activities.slice(0, 5).map((activity) => (
                  <div key={activity.id}>
                    <div className="flex items-start justify-between gap-4">
                      <p className="text-sm font-semibold">
                        {activity.title}
                        {activity.organisation ? <span className="font-medium text-slate-500"> — {activity.organisation}</span> : null}
                      </p>
                      {activity.period ? <p className="shrink-0 text-xs text-slate-500">{activity.period}</p> : null}
                    </div>
                    {activity.description ? <p className="mt-0.5 text-sm leading-5 text-slate-600">{activity.description}</p> : null}
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {data.experience.length ? (
            <section>
              <SectionHeading data={data} title="Experience" icon={Briefcase} />
              <div className="mt-3 space-y-3">
                {data.experience.slice(0, 3).map((item) => (
                  <div key={item.id}>
                    <div className="flex items-start justify-between gap-4">
                      <p className="text-sm font-semibold">
                        {item.role}
                        {item.company ? <span className="font-medium text-slate-500"> — {item.company}</span> : null}
                      </p>
                      <p className="shrink-0 text-xs text-slate-500">
                        {[item.startDate, item.current ? "Present" : item.endDate].filter(Boolean).join(" - ")}
                      </p>
                    </div>
                    {item.bullets.filter(Boolean).length ? (
                      <ul className="mt-1 list-disc space-y-0.5 pl-4 text-sm leading-5 text-slate-600">
                        {item.bullets.filter(Boolean).slice(0, 3).map((bullet) => (
                          <li key={bullet}>{bullet}</li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {data.education.length ? (
            <section>
              <SectionHeading data={data} title="Education" icon={GraduationCap} />
              <div className="mt-2 space-y-1.5 text-sm">
                {data.education.map((item) => (
                  <p key={item.id}>
                    <span className="font-semibold">{item.degree || "Degree"}</span>
                    <span className="text-slate-600"> — {[item.school, item.endDate].filter(Boolean).join(", ")}</span>
                  </p>
                ))}
              </div>
            </section>
          ) : null}

          {identityDetails.length ? (
            <section>
              <SectionHeading data={data} title="Personal Details" icon={UserRound} />
              <div className="mt-3 grid gap-x-8 gap-y-2 text-sm sm:grid-cols-2">
                {identityDetails.map(([label, value]) => (
                  <p key={label} className="flex justify-between gap-4 border-b border-slate-100 pb-1.5">
                    <span className="text-slate-500">{label}</span>
                    <span className="text-right font-medium">{value}</span>
                  </p>
                ))}
              </div>
            </section>
          ) : null}

          {data.skills.length ? (
            <section>
              <SectionHeading data={data} title="Skills" icon={Sparkles} />
              <p className="mt-2 text-sm leading-6 text-slate-700">{data.skills.slice(0, 12).join("  ·  ")}</p>
            </section>
          ) : null}

          {data.languages.length ? (
            <section>
              <SectionHeading data={data} title="Languages" icon={Languages} />
              <div className="mt-2 text-sm text-slate-700">
                <SmartLanguageList data={data} compact />
              </div>
            </section>
          ) : null}

          <CustomSectionsBlock data={data} />
          <SignatureBlock data={data} />
        </main>
      </div>
    </article>
  );
}

export function ResumePreview({
  data: sourceData,
  layout = "modern"
}: {
  data: ResumeData;
  layout?: ResumeLayout;
}) {
  const applyingPosition = sourceData.politicalProfile?.applyingPosition?.trim();
  const data: ResumeData =
    applyingPosition && layout !== "political" && layout !== "ncp-political"
      ? { ...sourceData, personalInfo: { ...sourceData.personalInfo, headline: sourceData.personalInfo.headline ? `${sourceData.personalInfo.headline} · Applying for: ${applyingPosition}` : `Applying for: ${applyingPosition}` } }
      : sourceData;

  const accentColor = getAccentColor(data);
  const resumeStyle = getResumeStyle(data, layout);
  const isMain = (section: Parameters<typeof isResumeSectionInPlacement>[1]) =>
    isResumeSectionInPlacement(layout, section, "main");
  const isSidebar = (section: Parameters<typeof isResumeSectionInPlacement>[1]) =>
    isResumeSectionInPlacement(layout, section, "sidebar");

  if (isDocxOnePageLayout(layout)) {
    return <DocxOnePagePreview data={data} layout={layout} />;
  }

  if (layout === "3d-template") {
    return <ThreeDTemplatePreview data={data} />;
  }

  if (layout === "premium-baxter") {
    return <PremiumBaxterPreview data={data} />;
  }

  if (layout === "premium-taylor-mono") {
    return <PremiumTaylorPreview data={data} variant="mono" />;
  }

  if (layout === "premium-taylor-teal") {
    return <PremiumTaylorPreview data={data} variant="teal" />;
  }

  if (layout === "uae-gulf") {
    return <UaeGulfPreview data={data} />;
  }

  if (layout === "ncp-political") {
    return <NcpPoliticalPreview data={data} />;
  }

  if (layout === "political") {
    return <PoliticalPreview data={data} />;
  }

  if (layout === "executive") {
    return (
      <article className="mx-auto aspect-[0.707/1] w-full max-w-[760px] overflow-hidden rounded-lg border bg-white text-slate-950 shadow-sm" style={resumeStyle}>
        <header className="flex items-center gap-5 px-5 sm:px-8 py-7 text-white" style={{ backgroundColor: accentColor }}>
          <ProfilePhoto src={data.personalInfo.photo} className="h-28 w-28 shrink-0 border border-white/20" />
          <div>
            <h1 className="text-4xl font-bold uppercase leading-tight">{data.personalInfo.fullName || "Candidate Name"}</h1>
            <p className="mt-2 text-base text-white/85">{data.personalInfo.headline || "Target Role"}</p>
            <div className="mt-3">
              <ContactItems data={data} inverse compact />
            </div>
          </div>
        </header>
        <div className="grid gap-6 px-5 sm:px-8 py-7 sm:grid-cols-[1fr_240px]">
          <main>
            <CorporateMainSection title="Career Objective" data={data} icon={UserRound}>
              <p>{data.summary || "A focused career objective will appear here."}</p>
            </CorporateMainSection>
            <CorporateMainSection title="Professional Experience" data={data} icon={Briefcase}>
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
            {isMain("education") ? <EducationBlock data={data} /> : null}
            {isMain("certifications") ? <CertificationsBlock data={data} /> : null}
            {isMain("customSections") ? <CustomSectionsBlock data={data} /> : null}
          </main>
          <aside className="space-y-5 border-slate-200 sm:border-l sm:pl-5">
            {isSidebar("skills") ? <SkillsBlock data={data} /> : null}
            {isSidebar("hobbies") ? <HobbiesBlock data={data} /> : null}
            {isSidebar("education") ? <EducationBlock data={data} /> : null}
            {isSidebar("certifications") ? <CertificationsBlock data={data} /> : null}
            {isSidebar("personalDetails") ? <PersonalDetailsBlock data={data} /> : null}
            {isSidebar("customSections") ? <CustomSectionsBlock data={data} /> : null}
            {isSidebar("signature") ? <SignatureBlock data={data} /> : null}
            {isSidebar("languages") && data.languages.length ? (
              <div>
                <SectionHeading data={data} title="Languages" icon={Languages} />
                <div className="mt-2 text-sm text-slate-700" style={{ color: getTextColor(data) }}>
                  <SmartLanguageList data={data} compact />
                </div>
              </div>
            ) : null}
          </aside>
        </div>
      </article>
    );
  }

  if (layout === "corporate") {
    const details = [data.personalDetails?.nationality, data.personalDetails?.visaStatus, data.personalDetails?.drivingLicense].filter(Boolean);

    return (
      <article className="mx-auto grid aspect-[0.707/1] w-full max-w-[760px] overflow-hidden rounded-lg border bg-white text-slate-950 shadow-sm sm:grid-cols-[220px_1fr]" style={resumeStyle}>
        <aside className="px-6 py-8 text-white" style={{ backgroundColor: accentColor }}>
          <div className="mb-8">
            <ProfilePhoto src={data.personalInfo.photo} className="mb-4 h-28 w-28 border border-white/20" />
            <p className="text-xs uppercase tracking-normal text-white/60">Corporate Resume</p>
            <h1 className="mt-2 text-2xl font-bold uppercase leading-tight">
              {data.personalInfo.fullName || "Candidate Name"}
            </h1>
            <p className="mt-2 text-sm text-white/85">{data.personalInfo.headline || "Target Role"}</p>
          </div>

          <CorporateSidebarSection data={data} title="Contact" icon={MessageCircle}>
            <ContactItems data={data} inverse compact />
          </CorporateSidebarSection>

          {data.skills.length ? (
            <CorporateSidebarSection data={data} title="Skills" icon={Sparkles}>
              <ul className="space-y-1">
                {data.skills.map((skill) => (
                  <li key={skill}>{skill}</li>
                ))}
              </ul>
            </CorporateSidebarSection>
          ) : null}

          {isSidebar("education") && data.education.length ? (
            <CorporateSidebarSection data={data} title="Education" icon={GraduationCap}>
              <div className="space-y-2">
                {data.education.map((item) => (
                  <div key={item.id}>
                    <p className="font-semibold text-white">{item.degree || "Degree"}</p>
                    <p>{item.school || "School"}</p>
                  </div>
                ))}
              </div>
            </CorporateSidebarSection>
          ) : null}

          {isSidebar("languages") && data.languages.length ? (
            <CorporateSidebarSection data={data} title="Languages" icon={Languages}>
              <SmartLanguageList data={data} inverse compact />
            </CorporateSidebarSection>
          ) : null}

          {isSidebar("hobbies") && data.hobbies?.length ? (
            <CorporateSidebarSection data={data} title="Hobbies" icon={Heart}>
              <p>{data.hobbies.join(" | ")}</p>
            </CorporateSidebarSection>
          ) : null}

          {isSidebar("personalDetails") && details.length ? (
            <CorporateSidebarSection data={data} title="Details" icon={UserRound}>
              {details.map((item) => <p key={item}>{item}</p>)}
            </CorporateSidebarSection>
          ) : null}
          {isSidebar("signature") ? <SignatureBlock data={data} inverse /> : null}
        </aside>

        <main className="px-5 py-6 sm:px-8 sm:py-8">
          <CorporateMainSection title="Summary" data={data} icon={UserRound}>
            <p>{data.summary || "A concise professional summary will appear here."}</p>
          </CorporateMainSection>

          {isMain("education") ? <EducationBlock data={data} /> : null}

          <CorporateMainSection title="Work Experience" data={data} icon={Briefcase}>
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
            <CorporateMainSection title="Projects" data={data} icon={LinkIcon}>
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

          {isMain("certifications") && data.certifications.length ? (
            <CorporateMainSection title="Certifications" data={data} icon={BadgeCheck}>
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

          {isMain("customSections") ? (data.customSections ?? []).map((section) => (
            <CorporateMainSection key={section.id} title={section.title} data={data} icon={LinkIcon}>
              <div className="space-y-2">
                {section.fields.map((field) => (
                  <p key={field.id}>
                    <span className="font-semibold text-slate-900">{field.label}:</span> {field.value}
                  </p>
                ))}
              </div>
            </CorporateMainSection>
          )) : null}

          <CorporateMainSection title="Declaration" data={data} icon={BadgeCheck}>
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
      <article className="mx-auto aspect-[0.707/1] w-full max-w-[760px] overflow-hidden rounded-lg border bg-white p-5 sm:p-9 text-slate-950 shadow-sm" style={resumeStyle}>
        <header className="border-b-2 pb-4 text-center" style={{ borderColor: accentColor }}>
          <ProfilePhoto src={data.personalInfo.photo} className="mx-auto mb-3 rounded-full" />
          <h1 className="text-3xl font-bold uppercase" style={{ color: getHeadingColor(data) }}>{data.personalInfo.fullName || "Candidate Name"}</h1>
          <p className="mt-2 text-sm" style={{ color: accentColor }}>{data.personalInfo.headline || "Target Role"}</p>
          <div className="mt-2">
            <ContactItems data={data} compact align="center" />
          </div>
        </header>

        <section className="mt-5">
          <SectionHeading data={data} title="Professional Profile" icon={UserRound} />
          <p className="mt-2 text-sm leading-6 text-slate-700" style={{ color: getTextColor(data) }}>
            {data.summary || "A concise professional summary will appear here."}
          </p>
        </section>

        <ExperienceSection data={data} />

        <section className="mt-5 grid gap-5 sm:grid-cols-2">
          <EducationBlock data={data} />
          <SkillsBlock data={data} />
          <HobbiesBlock data={data} />
          <CertificationsBlock data={data} />
          <PersonalDetailsBlock data={data} />
          <CustomSectionsBlock data={data} />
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
            <ProfilePhoto src={data.personalInfo.photo} className="mb-3 h-20 w-20" />
            <h1 className="text-2xl font-bold" style={{ color: getHeadingColor(data) }}>{data.personalInfo.fullName || "Candidate Name"}</h1>
            <p className="mt-1 text-sm font-medium" style={{ color: accentColor }}>
              {data.personalInfo.headline || "Target Role"}
            </p>
          </div>
          <div className="text-xs leading-5 text-slate-600 sm:text-right">
            <ContactItems data={data} compact align="right" />
          </div>
        </header>

        <div className="mt-4 grid gap-5 sm:grid-cols-[1fr_170px]">
          <main>
            <section>
              <SectionHeading data={data} title="Summary" icon={UserRound} />
              <p className="mt-2 text-sm leading-5 text-slate-700" style={{ color: getTextColor(data) }}>
                {data.summary || "A concise professional summary will appear here."}
              </p>
            </section>
            <ExperienceSection data={data} compact />
            {isMain("education") ? <EducationBlock data={data} /> : null}
            {isMain("certifications") ? <CertificationsBlock data={data} /> : null}
            {isMain("customSections") ? <CustomSectionsBlock data={data} /> : null}
          </main>
          <aside className="space-y-5 border-slate-200 sm:border-l sm:pl-4">
            {isSidebar("skills") ? <SkillsBlock data={data} /> : null}
            {isSidebar("hobbies") ? <HobbiesBlock data={data} /> : null}
            {isSidebar("education") ? <EducationBlock data={data} /> : null}
            {isSidebar("certifications") ? <CertificationsBlock data={data} /> : null}
            {isSidebar("personalDetails") ? <PersonalDetailsBlock data={data} /> : null}
            {isSidebar("customSections") ? <CustomSectionsBlock data={data} /> : null}
            {isSidebar("signature") ? <SignatureBlock data={data} /> : null}
          </aside>
        </div>
      </article>
    );
  }

  return (
    <article className="mx-auto aspect-[0.707/1] w-full max-w-[760px] overflow-hidden rounded-lg border bg-white p-5 sm:p-8 text-slate-950 shadow-sm" style={resumeStyle}>
      <header className="flex items-start gap-4 border-b pb-4">
        <ProfilePhoto src={data.personalInfo.photo} className="shrink-0" />
        <div>
          <h1 className="text-3xl font-bold" style={{ color: getHeadingColor(data) }}>{data.personalInfo.fullName || "Candidate Name"}</h1>
          <p className="mt-1 text-sm font-medium" style={{ color: accentColor }}>
            {data.personalInfo.headline || "Target Role"}
          </p>
          <div className="mt-2">
            <ContactItems data={data} compact />
          </div>
        </div>
      </header>

      <section className="mt-5">
        <SectionHeading data={data} title="Summary" icon={UserRound} />
        <p className="mt-2 text-sm leading-6 text-slate-700" style={{ color: getTextColor(data) }}>
          {data.summary || "A concise professional summary will appear here."}
        </p>
      </section>

      <ExperienceSection data={data} />

      <section className="mt-5 grid gap-5 sm:grid-cols-2">
        <EducationBlock data={data} />
        <SkillsBlock data={data} />
        <HobbiesBlock data={data} />
        <CertificationsBlock data={data} />
        <PersonalDetailsBlock data={data} />
        <CustomSectionsBlock data={data} />
        <SignatureBlock data={data} />
      </section>
    </article>
  );
}
