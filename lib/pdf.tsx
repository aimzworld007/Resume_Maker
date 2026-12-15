import React from "react";
import { Document, Image, Page, StyleSheet, Text, View, renderToStream } from "@react-pdf/renderer";
import { ResumeData, ResumeLayout } from "@/types/resume";
import { isResumeSectionInPlacement } from "@/lib/resume-section-placement";
import { displayPoliticalPosition, politicalProfileCustomSection, translatePoliticalPosition } from "@/lib/political-positions";

type ReactClientInternals = {
  A?: Record<string, unknown> | null;
  H?: Record<string, unknown> | null;
  __resumePdfOwnerPatchInstalled?: boolean;
};

type ReactWithClientInternals = typeof React & {
  __CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE?: ReactClientInternals;
};

const reactClientInternals = (React as ReactWithClientInternals).__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
const originalCreateElement = React.createElement;

function patchPdfDispatcher(dispatcher: ReactClientInternals["H"]) {
  if (dispatcher && typeof dispatcher === "object" && typeof dispatcher.getOwner !== "function") {
    dispatcher.getOwner = () => null;
  }

  return dispatcher;
}

function createElementWithPdfDevOwnerPatch(...args: Parameters<typeof React.createElement>) {
  patchPdfDispatcher(reactClientInternals?.H);
  patchPdfDispatcher(reactClientInternals?.A);

  return originalCreateElement(...args);
}

function ensureReactPdfDevCompatibility() {
  if (!reactClientInternals) return;

  if (!reactClientInternals.__resumePdfOwnerPatchInstalled) {
    let currentAsyncDispatcher = patchPdfDispatcher(reactClientInternals.A);
    let currentHookDispatcher = patchPdfDispatcher(reactClientInternals.H);

    Object.defineProperty(reactClientInternals, "A", {
      configurable: true,
      get() {
        return currentAsyncDispatcher;
      },
      set(nextDispatcher) {
        currentAsyncDispatcher = patchPdfDispatcher(nextDispatcher);
      }
    });

    Object.defineProperty(reactClientInternals, "H", {
      configurable: true,
      get() {
        return currentHookDispatcher;
      },
      set(nextDispatcher) {
        currentHookDispatcher = patchPdfDispatcher(nextDispatcher);
      }
    });

    reactClientInternals.__resumePdfOwnerPatchInstalled = true;
  }

  if (React.createElement === createElementWithPdfDevOwnerPatch) return;

  React.createElement = createElementWithPdfDevOwnerPatch as typeof React.createElement;
}

function getPdfAccent(data: ResumeData) {
  return data.customization?.accentColor || "#0f766e";
}

function getPdfTextColor(data: ResumeData) {
  return data.customization?.textColor || "#111827";
}

function getPdfHeadingColor(data: ResumeData) {
  return data.customization?.headingColor || "#334155";
}

function getPdfWeight(data: ResumeData) {
  switch (data.customization?.fontWeight) {
    case "medium":
      return 500;
    case "bold":
      return 700;
    default:
      return 400;
  }
}

function getPdfFont(data: ResumeData, layout?: ResumeLayout) {
  switch (data.customization?.fontFamily) {
    case "serif":
    case "georgia":
    case "garamond":
      return "Times-Roman";
    case "mono":
    case "courier":
      return "Courier";
    default:
      return layout === "classic" ? "Times-Roman" : "Helvetica";
  }
}

function getPdfSignatureFont(data: ResumeData) {
  switch (data.customization?.signatureFont) {
    case "classic":
      return "Times-Roman";
    case "clean":
      return "Helvetica-Oblique";
    default:
      return "Times-Italic";
  }
}

function getPdfSignatureSize(data: ResumeData) {
  switch (data.customization?.signatureSize) {
    case "large":
      return 18;
    case "medium":
      return 14;
    default:
      return 11;
  }
}

function getPdfContactItems(data: ResumeData) {
  return [
    data.personalInfo.email && `Email: ${data.personalInfo.email}`,
    data.personalInfo.phone && `WhatsApp: ${data.personalInfo.phone}`,
    (data.personalInfo.location || data.personalInfo.country) &&
      `Location: ${[data.personalInfo.location, data.personalInfo.country].filter(Boolean).join(", ")}`,
    ...(data.personalInfo.socialLinks?.length
      ? data.personalInfo.socialLinks.filter((link) => link.url?.trim()).map((link) => `${link.type}: ${link.url}`)
      : [
          data.personalInfo.website && `Web: ${data.personalInfo.website}`,
          data.personalInfo.linkedin && `LinkedIn: ${data.personalInfo.linkedin}`,
          data.personalInfo.github && `GitHub: ${data.personalInfo.github}`
        ])
  ].filter(Boolean) as string[];
}

function getPdfLanguageScore(proficiency?: string) {
  const value = proficiency?.toLowerCase() ?? "";

  if (value.includes("native") || value.includes("bilingual") || value.includes("mother")) return 5;
  if (value.includes("fluent") || value.includes("advanced")) return 4;
  if (value.includes("professional") || value.includes("working") || value.includes("business")) return 3;
  if (value.includes("conversation") || value.includes("intermediate")) return 2;
  if (value.includes("basic") || value.includes("beginner") || value.includes("elementary")) return 1;

  return proficiency ? 3 : 0;
}

function PdfLanguageList({
  data,
  languages,
  inverse = false,
  compact = false
}: {
  data: ResumeData;
  languages?: ResumeData["languages"];
  inverse?: boolean;
  compact?: boolean;
}) {
  const items = (languages ?? data.languages).filter((item) => item.name || item.proficiency);
  const accent = getPdfAccent(data);
  const textColor = inverse ? "#e5e7eb" : getPdfTextColor(data);
  const mutedColor = inverse ? "#cbd5e1" : "#64748b";
  const trackColor = inverse ? "#ffffff40" : "#e2e8f0";
  const fillColor = inverse ? "#ffffff" : accent;

  if (!items.length) return null;

  return (
    <View>
      {items.map((item) => {
        const score = getPdfLanguageScore(item.proficiency);

        return (
          <View key={item.id} style={{ marginBottom: compact ? 4 : 6 }}>
            <View style={styles.languageRow}>
              <Text style={[styles.languageName, { color: textColor }]}>{item.name || "Language"}</Text>
              {item.proficiency ? <Text style={[styles.languageLevel, { color: mutedColor }]}>{item.proficiency}</Text> : null}
            </View>
            <View style={styles.languageBarRow}>
              {Array.from({ length: 5 }).map((_, index) => (
                <View
                  key={index}
                  style={[styles.languageBar, { backgroundColor: index < score ? fillColor : trackColor }]}
                />
              ))}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    padding: 28,
    fontSize: 9.4,
    fontFamily: "Helvetica",
    color: "#111827",
    lineHeight: 1.32
  },
  name: {
    fontSize: 22,
    fontWeight: 700,
    marginBottom: 3
  },
  headline: {
    fontSize: 10,
    color: "#0f766e",
    marginBottom: 5
  },
  contact: {
    color: "#4b5563",
    marginBottom: 10
  },
  languageRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 6,
    marginBottom: 2
  },
  languageName: {
    fontSize: 8.8,
    fontWeight: 700
  },
  languageLevel: {
    fontSize: 7.6
  },
  languageBarRow: {
    flexDirection: "row",
    gap: 2
  },
  languageBar: {
    height: 2,
    flexGrow: 1,
    borderRadius: 2
  },
  photo: {
    width: 48,
    height: 48,
    objectFit: "cover",
    borderRadius: 8,
    marginBottom: 6
  },
  photoRound: {
    width: 48,
    height: 48,
    objectFit: "cover",
    borderRadius: 24,
    marginHorizontal: "auto",
    marginBottom: 6
  },
  section: {
    marginTop: 8
  },
  heading: {
    fontSize: 10.5,
    fontWeight: 700,
    borderBottom: "1px solid #d1d5db",
    paddingBottom: 2,
    marginBottom: 4,
    textTransform: "uppercase"
  },
  rowTitle: {
    fontSize: 10,
    fontWeight: 700
  },
  muted: {
    color: "#6b7280"
  },
  bullet: {
    marginLeft: 8,
    marginTop: 1
  },
  skills: {
    lineHeight: 1.35
  },
  classicPage: {
    padding: 32,
    fontSize: 9.4,
    fontFamily: "Times-Roman",
    color: "#111827",
    lineHeight: 1.32
  },
  classicHeader: {
    textAlign: "center",
    borderBottom: "2px solid #111827",
    paddingBottom: 8,
    marginBottom: 8
  },
  compactPage: {
    padding: 22,
    fontSize: 8.8,
    fontFamily: "Helvetica",
    color: "#111827",
    lineHeight: 1.28
  },
  compactHeader: {
    borderBottom: "1px solid #d1d5db",
    paddingBottom: 6,
    marginBottom: 6
  },
  sidebarRow: {
    flexDirection: "row",
    gap: 10
  },
  mainColumn: {
    width: "67%"
  },
  sideColumn: {
    width: "33%",
    borderLeft: "1px solid #e5e7eb",
    paddingLeft: 8
  },
  corporatePage: {
    flexDirection: "row",
    padding: 0,
    fontSize: 8.9,
    fontFamily: "Helvetica",
    color: "#111827",
    lineHeight: 1.3
  },
  corporateSidebar: {
    width: 156,
    minHeight: "100%",
    backgroundColor: "#111827",
    color: "#ffffff",
    paddingTop: 24,
    paddingHorizontal: 16,
    paddingBottom: 22
  },
  corporateMain: {
    flex: 1,
    paddingTop: 24,
    paddingHorizontal: 24,
    paddingBottom: 22
  },
  corporateEyebrow: {
    fontSize: 8,
    color: "#cbd5e1",
    textTransform: "uppercase",
    marginBottom: 5
  },
  corporateName: {
    fontSize: 19,
    lineHeight: 1.05,
    fontWeight: 700,
    textTransform: "uppercase",
    marginBottom: 4
  },
  corporateHeadline: {
    color: "#fde68a",
    fontSize: 9,
    lineHeight: 1.2,
    marginBottom: 10
  },
  corporatePhoto: {
    width: 60,
    height: 60,
    objectFit: "cover",
    borderRadius: 8,
    marginBottom: 10
  },
  corporateSideSection: {
    marginTop: 10
  },
  corporateSideHeading: {
    color: "#ffffff",
    fontSize: 9,
    fontWeight: 700,
    textTransform: "uppercase",
    borderBottom: "1px solid #475569",
    paddingBottom: 3,
    marginBottom: 4
  },
  corporateSideText: {
    color: "#e5e7eb",
    lineHeight: 1.35
  },
  corporateMainSection: {
    marginBottom: 9
  },
  corporateMainHeading: {
    fontSize: 11,
    fontWeight: 700,
    textTransform: "uppercase",
    borderBottom: "1px solid #cbd5e1",
    paddingBottom: 3,
    marginBottom: 5
  },
  corporateRole: {
    fontSize: 9.8,
    fontWeight: 700,
    textTransform: "uppercase"
  },
  corporateCompany: {
    color: "#475569",
    fontWeight: 700,
    marginTop: 2
  },
  corporateBody: {
    lineHeight: 1.35,
    color: "#334155"
  },
  executiveHeader: {
    backgroundColor: "#0f172a",
    color: "#ffffff",
    padding: 22,
    flexDirection: "row",
    gap: 12
  },
  executivePage: {
    padding: 0,
    fontSize: 8.9,
    fontFamily: "Helvetica",
    color: "#111827",
    lineHeight: 1.3
  },
  executiveBody: {
    flexDirection: "row",
    padding: 22,
    gap: 12
  },
  executiveMain: {
    width: "65%"
  },
  executiveSide: {
    width: "35%",
    borderLeft: "1px solid #e2e8f0",
    paddingLeft: 10
  },
  onePage: {
    padding: 24,
    fontSize: 7.8,
    fontFamily: "Helvetica",
    color: "#111827",
    lineHeight: 1.22
  },
  onePageName: {
    fontSize: 20,
    fontWeight: 700,
    textTransform: "uppercase",
    lineHeight: 1.05
  },
  onePageHeadline: {
    fontSize: 9,
    marginTop: 3,
    marginBottom: 4
  },
  onePageContact: {
    color: "#4b5563",
    fontSize: 7,
    lineHeight: 1.25
  },
  onePageSection: {
    marginTop: 7
  },
  onePageHeading: {
    fontSize: 8.4,
    fontWeight: 700,
    textTransform: "uppercase",
    borderBottom: "1px solid #d1d5db",
    paddingBottom: 2,
    marginBottom: 3
  },
  onePageBody: {
    lineHeight: 1.28
  },
  onePageRow: {
    flexDirection: "row",
    gap: 12
  },
  onePageMain: {
    width: "65%"
  },
  onePageSide: {
    width: "35%",
    borderLeft: "1px solid #e5e7eb",
    paddingLeft: 10
  },
  onePageSidebar: {
    width: 150,
    padding: 18,
    minHeight: "100%"
  },
  onePageSidebarMain: {
    flex: 1,
    padding: 20
  },
  onePageSkill: {
    marginBottom: 2
  },
  threeDPage: {
    padding: 24,
    fontSize: 7.6,
    fontFamily: "Helvetica",
    color: "#2e3438",
    lineHeight: 1.25,
    backgroundColor: "#f4f4f2"
  },
  threeDWrap: {
    flexDirection: "row",
    gap: 22
  },
  threeDSidebar: {
    width: 150,
    paddingTop: 6
  },
  threeDMain: {
    flex: 1,
    paddingTop: 26
  },
  threeDPhotoWrap: {
    width: 108,
    height: 108,
    borderRadius: 54,
    border: "1px solid #b7bcc0",
    backgroundColor: "#e9e9e7",
    marginHorizontal: "auto",
    marginBottom: 18,
    alignItems: "center",
    justifyContent: "center"
  },
  threeDPhotoInner: {
    width: 84,
    height: 84,
    borderRadius: 42,
    border: "2px solid #ffffff",
    backgroundColor: "#cbd1d4",
    alignItems: "center",
    justifyContent: "center"
  },
  threeDPhoto: {
    width: 84,
    height: 84,
    borderRadius: 42,
    objectFit: "cover"
  },
  threeDHeading: {
    fontSize: 8.2,
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: 1.8,
    color: "#24292d",
    borderTop: "1px solid #24292d",
    borderBottom: "1px solid #24292d",
    paddingTop: 4,
    paddingBottom: 4,
    marginBottom: 7
  },
  threeDMuted: {
    color: "#6f767c",
    lineHeight: 1.35
  },
  threeDSection: {
    marginTop: 16
  },
  threeDContactRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginBottom: 5
  },
  threeDContactIcon: {
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: "#2b3136",
    color: "#ffffff",
    fontSize: 5,
    textAlign: "center",
    paddingTop: 2
  },
  threeDSkillTrack: {
    height: 2,
    backgroundColor: "#c3c6c8",
    marginTop: 2,
    marginBottom: 5
  },
  threeDSkillFill: {
    height: 2,
    backgroundColor: "#24292d"
  },
  threeDNameRibbon: {
    backgroundColor: "#222b31",
    color: "#ffffff",
    paddingVertical: 14,
    paddingHorizontal: 26,
    marginBottom: 22
  },
  threeDName: {
    fontSize: 23,
    fontWeight: 700,
    textTransform: "uppercase",
    lineHeight: 1
  },
  threeDHeadline: {
    marginTop: 3,
    fontSize: 8,
    color: "#cbd5d9",
    textTransform: "uppercase",
    letterSpacing: 1.4
  },
  threeDTimelineItem: {
    borderLeft: "1px solid #b9bdc0",
    paddingLeft: 12,
    marginBottom: 10,
    position: "relative"
  },
  threeDDot: {
    position: "absolute",
    left: -3,
    top: 2,
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: "#2c3338"
  },
  threeDDate: {
    fontSize: 7,
    fontWeight: 700,
    color: "#5b6268",
    marginBottom: 3
  },
  threeDItemTitle: {
    fontSize: 8,
    fontWeight: 700,
    textTransform: "uppercase",
    color: "#24292d"
  },
  threeDItemSubtitle: {
    fontSize: 6.7,
    fontWeight: 700,
    textTransform: "uppercase",
    color: "#697179",
    marginTop: 1
  }
});

function Section({ title, children, data }: { title: string; children: React.ReactNode; data?: ResumeData }) {
  return (
    <View style={styles.section}>
      <Text style={[styles.heading, data ? { color: getPdfHeadingColor(data), fontWeight: 700 } : {}]}>{title}</Text>
      {children}
    </View>
  );
}

function Header({
  data,
  layout
}: {
  data: ResumeData;
  layout: ResumeLayout;
}) {
  const contact = getPdfContactItems(data).join(layout === "compact" ? " / " : " | ");

  if (layout === "classic") {
    return (
      <View style={styles.classicHeader}>
        {data.personalInfo.photo ? <Image src={data.personalInfo.photo} style={styles.photoRound} /> : null}
        <Text style={[styles.name, { color: getPdfHeadingColor(data), fontWeight: 700 }]}>{data.personalInfo.fullName || "Candidate Name"}</Text>
        {data.personalInfo.headline ? <Text style={{ color: getPdfAccent(data) }}>{data.personalInfo.headline}</Text> : null}
        <Text style={styles.contact}>{contact}</Text>
      </View>
    );
  }

  return (
    <View style={layout === "compact" ? styles.compactHeader : undefined}>
      {data.personalInfo.photo ? <Image src={data.personalInfo.photo} style={styles.photo} /> : null}
      <Text style={[styles.name, { color: getPdfHeadingColor(data), fontWeight: 700 }]}>{data.personalInfo.fullName || "Candidate Name"}</Text>
      {data.personalInfo.headline ? (
        <Text style={[styles.headline, { color: getPdfAccent(data) }]}>{data.personalInfo.headline}</Text>
      ) : null}
      <Text style={styles.contact}>{contact}</Text>
    </View>
  );
}

function Signature({ data }: { data: ResumeData }) {
  const signatureImage = data.customization?.signatureImage;
  const signatureText = data.customization?.signatureText;

  if (!signatureImage && !signatureText) return null;

  return (
    <Section title="Signature" data={data}>
      {signatureImage ? (
        <Image src={signatureImage} style={{ width: 118, height: 42, objectFit: "contain" }} />
      ) : (
        <Text style={{ fontFamily: getPdfSignatureFont(data), fontSize: getPdfSignatureSize(data) }}>{signatureText}</Text>
      )}
    </Section>
  );
}

function CustomSections({ data }: { data: ResumeData }) {
  const sections = data.customSections ?? [];
  if (!sections.length) return null;

  return (
    <>
      {sections.map((section) => (
        <Section key={section.id} title={section.title} data={data}>
          {section.fields.map((field) => (
            <Text key={field.id} style={{ color: getPdfTextColor(data), marginBottom: 2 }}>
              <Text style={{ fontWeight: 700 }}>{field.label}: </Text>
              {field.value}
            </Text>
          ))}
        </Section>
      ))}
    </>
  );
}

function Experience({ data }: { data: ResumeData }) {
  if (!data.experience.length) return null;

  return (
    <Section title="Experience" data={data}>
      {data.experience.map((item) => (
        <View key={item.id} style={{ marginBottom: 5 }}>
          <Text style={[styles.rowTitle, { color: getPdfTextColor(data), fontWeight: 700 }]}>
            {item.role} | {item.company}
          </Text>
          <Text style={styles.muted}>
            {[item.location, item.startDate, item.current ? "Present" : item.endDate]
              .filter(Boolean)
              .join(" | ")}
          </Text>
          {item.bullets.filter(Boolean).map((bullet) => (
            <Text key={bullet} style={[styles.bullet, { color: getPdfTextColor(data) }]}>
              - {bullet}
            </Text>
          ))}
        </View>
      ))}
    </Section>
  );
}

function Education({ data }: { data: ResumeData }) {
  if (!data.education.length) return null;

  return (
    <Section title="Education" data={data}>
      {data.education.map((item) => (
        <View key={item.id} style={{ marginBottom: 4 }}>
          <Text style={[styles.rowTitle, { color: getPdfTextColor(data), fontWeight: 700 }]}>{item.degree}{item.showResult && item.result ? ` — Result: ${item.result}${item.resultTotal ? ` / ${item.resultTotal}` : ""}` : ""}</Text>
          <Text style={styles.muted}>
            {[item.school, item.location, item.endDate].filter(Boolean).join(" | ")}
          </Text>
        </View>
      ))}
    </Section>
  );
}

function Skills({ data }: { data: ResumeData }) {
  if (!data.skills.length) return null;

  return (
    <Section title="Skills" data={data}>
      <Text style={[styles.skills, { color: getPdfTextColor(data) }]}>{data.skills.join(" | ")}</Text>
    </Section>
  );
}

function Hobbies({ data }: { data: ResumeData }) {
  if (!data.hobbies?.length) return null;

  return (
    <Section title="Hobbies" data={data}>
      <Text style={[styles.skills, { color: getPdfTextColor(data) }]}>{data.hobbies.join(" | ")}</Text>
    </Section>
  );
}

function Projects({ data }: { data: ResumeData }) {
  if (!data.projects.length) return null;

  return (
    <Section title="Projects" data={data}>
      {data.projects.map((project) => (
        <View key={project.id} style={{ marginBottom: 4 }}>
          <Text style={[styles.rowTitle, { color: getPdfTextColor(data), fontWeight: 700 }]}>{project.name}</Text>
          <Text style={{ color: getPdfTextColor(data) }}>{project.description}</Text>
          {project.highlights.map((highlight) => (
            <Text key={highlight} style={[styles.bullet, { color: getPdfTextColor(data) }]}>
              - {highlight}
            </Text>
          ))}
        </View>
      ))}
    </Section>
  );
}

function Certifications({ data }: { data: ResumeData }) {
  if (!data.certifications.length) return null;

  return (
    <Section title="Certifications" data={data}>
      {data.certifications.map((item) => (
        <View key={item.id} style={{ marginBottom: 4 }}>
          <Text style={[styles.rowTitle, { color: getPdfTextColor(data), fontWeight: 700 }]}>{item.name}</Text>
          <Text style={styles.muted}>{[item.issuer, item.issuedAt].filter(Boolean).join(" | ")}</Text>
        </View>
      ))}
    </Section>
  );
}

function Languages({ data }: { data: ResumeData }) {
  if (!data.languages.length) return null;

  return (
    <Section title="Languages" data={data}>
      <PdfLanguageList data={data} compact />
    </Section>
  );
}

function PersonalDetails({ data }: { data: ResumeData }) {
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
    <Section title="Details" data={data}>
      <Text style={[styles.skills, { color: getPdfTextColor(data) }]}>{details.join(" | ")}</Text>
    </Section>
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

function OnePageSection({
  title,
  children,
  data,
  inverse = false
}: {
  title: string;
  children: React.ReactNode;
  data: ResumeData;
  inverse?: boolean;
}) {
  return (
    <View style={styles.onePageSection}>
      <Text style={[styles.onePageHeading, { color: inverse ? "#ffffff" : getPdfHeadingColor(data), borderBottomColor: inverse ? "#ffffff55" : "#d1d5db" }]}>
        {title}
      </Text>
      <View>{children}</View>
    </View>
  );
}

function OnePageExperience({ data, limit = 3, bulletLimit = 1 }: { data: ResumeData; limit?: number; bulletLimit?: number }) {
  const items = data.experience.slice(0, limit);
  if (!items.length) return null;

  return (
    <OnePageSection title="Experience" data={data}>
      {items.map((item) => (
        <View key={item.id} style={{ marginBottom: 4 }}>
          <Text style={[styles.rowTitle, { color: getPdfTextColor(data), fontWeight: 700 }]}>
            {[item.role, item.company].filter(Boolean).join(" | ")}
          </Text>
          <Text style={[styles.muted, { fontSize: 7 }]}>
            {[item.location, item.startDate, item.current ? "Present" : item.endDate].filter(Boolean).join(" | ")}
          </Text>
          {item.bullets.filter(Boolean).slice(0, bulletLimit).map((bullet) => (
            <Text key={bullet} style={[styles.bullet, styles.onePageBody, { color: getPdfTextColor(data) }]}>
              - {bullet}
            </Text>
          ))}
        </View>
      ))}
    </OnePageSection>
  );
}

function OnePageEducation({ data, inverse = false, limit = 2 }: { data: ResumeData; inverse?: boolean; limit?: number }) {
  const items = data.education.slice(0, limit);
  if (!items.length) return null;

  return (
    <OnePageSection title="Education" data={data} inverse={inverse}>
      {items.map((item) => (
        <View key={item.id} style={{ marginBottom: 3 }}>
          <Text style={{ color: inverse ? "#ffffff" : getPdfTextColor(data), fontWeight: 700 }}>{item.degree}</Text>
          <Text style={{ color: inverse ? "#e5e7eb" : "#6b7280", fontSize: 7 }}>
            {[item.school, item.location, item.endDate].filter(Boolean).join(" | ")}
          </Text>
        </View>
      ))}
    </OnePageSection>
  );
}

function OnePageSkills({ data, inverse = false, limit = 16 }: { data: ResumeData; inverse?: boolean; limit?: number }) {
  if (!data.skills.length) return null;

  return (
    <OnePageSection title="Skills" data={data} inverse={inverse}>
      {data.skills.slice(0, limit).map((skill) => (
        <Text key={skill} style={[styles.onePageSkill, { color: inverse ? "#e5e7eb" : getPdfTextColor(data) }]}>
          - {skill}
        </Text>
      ))}
    </OnePageSection>
  );
}

function OnePageExtras({ data, compact = false }: { data: ResumeData; compact?: boolean }) {
  const projects = data.projects.slice(0, 1);
  const certifications = data.certifications.slice(0, compact ? 2 : 3);
  const customSections = (data.customSections ?? []).slice(0, compact ? 1 : 2);

  return (
    <>
      {projects.length ? (
        <OnePageSection title="Projects" data={data}>
          {projects.map((project) => (
            <View key={project.id} style={{ marginBottom: 3 }}>
              <Text style={[styles.rowTitle, { color: getPdfTextColor(data), fontWeight: 700 }]}>{project.name}</Text>
              <Text style={[styles.onePageBody, { color: getPdfTextColor(data) }]}>{project.description}</Text>
            </View>
          ))}
        </OnePageSection>
      ) : null}
      {certifications.length ? (
        <OnePageSection title="Certifications" data={data}>
          <Text style={[styles.onePageBody, { color: getPdfTextColor(data) }]}>
            {certifications.map((item) => [item.name, item.issuer].filter(Boolean).join(" - ")).join(" | ")}
          </Text>
        </OnePageSection>
      ) : null}
      {customSections.map((section) => (
        <OnePageSection key={section.id} title={section.title} data={data}>
          {section.fields.slice(0, compact ? 3 : 4).map((field) => (
            <Text key={field.id} style={[styles.onePageBody, { color: getPdfTextColor(data), marginBottom: 1 }]}>
              <Text style={{ fontWeight: 700 }}>{field.label}: </Text>
              {field.value}
            </Text>
          ))}
        </OnePageSection>
      ))}
    </>
  );
}

function OnePageSidebar({
  data,
  inverse = false,
  fresher = false,
  compact = false,
  includeCoreSections = true
}: {
  data: ResumeData;
  inverse?: boolean;
  fresher?: boolean;
  compact?: boolean;
  includeCoreSections?: boolean;
}) {
  const languages = data.languages.slice(0, compact ? 3 : 4);
  const contact = getPdfContactItems(data).join(" | ");

  return (
    <>
      <OnePageSection title="Contact" data={data} inverse={inverse}>
        <Text style={[styles.onePageContact, { color: inverse ? "#e5e7eb" : "#4b5563" }]}>{contact}</Text>
      </OnePageSection>
      {includeCoreSections ? (
        <>
          {fresher ? <OnePageEducation data={data} inverse={inverse} limit={compact ? 2 : 3} /> : <OnePageSkills data={data} inverse={inverse} limit={compact ? 10 : 16} />}
          {fresher ? <OnePageSkills data={data} inverse={inverse} limit={compact ? 14 : 20} /> : <OnePageEducation data={data} inverse={inverse} />}
        </>
      ) : null}
      {languages.length ? (
        <OnePageSection title="Languages" data={data} inverse={inverse}>
          <PdfLanguageList data={data} languages={languages} inverse={inverse} compact />
        </OnePageSection>
      ) : null}
      {data.hobbies?.length && !compact ? (
        <OnePageSection title="Hobbies" data={data} inverse={inverse}>
          <Text style={{ color: inverse ? "#e5e7eb" : getPdfTextColor(data) }}>{data.hobbies.join(" | ")}</Text>
        </OnePageSection>
      ) : null}
    </>
  );
}

function DocxOnePageResume({ data, layout }: { data: ResumeData; layout: DocxOnePageLayout }) {
  const darkSidebar = layout === "docx-executive" || layout === "docx-pro";
  const minimalist = layout === "docx-minimalist";
  const fresher = layout === "docx-fresher";
  const elon = layout === "docx-elon";
  const accent = getPdfAccent(data);
  const contentScore =
    data.summary.split(/\s+/).filter(Boolean).length / 22 +
    data.experience.length * 3 +
    data.experience.reduce((total, item) => total + item.bullets.filter(Boolean).length, 0) +
    data.education.length +
    data.skills.length / 4 +
    data.projects.length * 2 +
    data.certifications.length +
    (data.customSections ?? []).length * 2;
  const compact = contentScore > 22 || Boolean(data.personalInfo.photo);
  const experienceLimit = fresher ? 1 : elon ? (compact ? 3 : 4) : compact ? 2 : 3;
  const bulletLimit = compact ? 1 : elon || layout === "docx-pro" ? 2 : 1;
  const isMain = (section: Parameters<typeof isResumeSectionInPlacement>[1]) =>
    isResumeSectionInPlacement(layout, section, "main");
  const isSidebar = (section: Parameters<typeof isResumeSectionInPlacement>[1]) =>
    isResumeSectionInPlacement(layout, section, "sidebar");
  const hasMainBody = Boolean(
    data.experience.slice(0, experienceLimit).length ||
      (isMain("education") && data.education.length) ||
      data.projects.length ||
      data.certifications.length ||
      (data.customSections ?? []).length
  );
  const promoteSidebarSections = !hasMainBody && Boolean(data.skills.length || data.education.length);
  const coreMainSections = (
    <>
      {isMain("education") ? <OnePageEducation data={data} limit={fresher ? (compact ? 2 : 3) : 2} /> : null}
      {isMain("skills") ? <OnePageSkills data={data} limit={fresher ? (compact ? 14 : 20) : compact ? 10 : 16} /> : null}
    </>
  );
  const coreSidebarSections = (
    <>
      {isSidebar("skills") ? <OnePageSkills data={data} limit={fresher ? (compact ? 14 : 20) : compact ? 10 : 16} /> : null}
      {isSidebar("education") ? <OnePageEducation data={data} limit={fresher ? (compact ? 2 : 3) : 2} /> : null}
    </>
  );

  const mainContent = (
    <>
      <OnePageSection title={layout === "docx-professional" ? "Professional Profile" : "Profile"} data={data}>
        <Text style={[styles.onePageBody, { color: getPdfTextColor(data) }]}>
          {data.summary}
        </Text>
      </OnePageSection>
      {coreMainSections}
      {promoteSidebarSections ? coreSidebarSections : null}
      {fresher ? <OnePageExtras data={data} compact={compact} /> : null}
      <OnePageExperience data={data} limit={experienceLimit} bulletLimit={bulletLimit} />
      {!fresher ? <OnePageExtras data={data} compact={compact} /> : null}
    </>
  );

  if (minimalist) {
    return (
      <Document title={`${data.personalInfo.fullName || "Resume"} Resume`}>
        <Page size="A4" wrap={false} style={[styles.onePage, { fontFamily: getPdfFont(data, layout), fontWeight: getPdfWeight(data) }]}>
          <View style={{ flexDirection: "row", justifyContent: "center", gap: 10, alignItems: "center", textAlign: "center", borderBottom: `1px solid ${accent}`, paddingBottom: 7, marginBottom: 7 }}>
            {data.personalInfo.photo ? <Image src={data.personalInfo.photo} style={styles.photoRound} /> : null}
            <View>
              <Text style={[styles.onePageName, { color: getPdfHeadingColor(data) }]}>{data.personalInfo.fullName || "Candidate Name"}</Text>
              <Text style={[styles.onePageHeadline, { color: accent }]}>{data.personalInfo.headline || "Target Role"}</Text>
              <Text style={styles.onePageContact}>{getPdfContactItems(data).join(" | ")}</Text>
            </View>
          </View>
          <View style={styles.onePageRow}>
            <View style={styles.onePageMain}>{mainContent}</View>
            <View style={styles.onePageSide}>
              {promoteSidebarSections ? null : coreSidebarSections}
              <Languages data={data} />
              <Signature data={data} />
            </View>
          </View>
        </Page>
      </Document>
    );
  }

  return (
    <Document title={`${data.personalInfo.fullName || "Resume"} Resume`}>
      <Page size="A4" wrap={false} style={[styles.corporatePage, { fontFamily: getPdfFont(data, layout), fontWeight: getPdfWeight(data), color: getPdfTextColor(data) }]}>
        <View style={[styles.onePageSidebar, { backgroundColor: darkSidebar ? (elon ? "#111827" : accent) : "#f8fafc", color: darkSidebar ? "#ffffff" : getPdfTextColor(data), borderRight: darkSidebar ? undefined : `1px solid ${accent}` }]}>
          {data.personalInfo.photo ? <Image src={data.personalInfo.photo} style={styles.corporatePhoto} /> : null}
          <Text style={{ fontSize: 7, textTransform: "uppercase", color: darkSidebar ? "#cbd5e1" : "#64748b", marginBottom: 4 }}>
            {fresher ? "Fresher Resume" : layout === "docx-modern" ? "Modern Resume" : "One Page Resume"}
          </Text>
          <Text style={[styles.onePageName, { color: darkSidebar ? "#ffffff" : getPdfHeadingColor(data), fontSize: 17 }]}>
            {data.personalInfo.fullName || (elon ? "ELON MUSK" : "Candidate Name")}
          </Text>
          <Text style={[styles.onePageHeadline, { color: darkSidebar ? "#e5e7eb" : accent }]}>{data.personalInfo.headline || "Target Role"}</Text>
          <OnePageSidebar data={data} inverse={darkSidebar} fresher={fresher} compact={compact} includeCoreSections={!promoteSidebarSections} />
        </View>
        <View style={[styles.onePageSidebarMain, elon ? { borderTop: `5px solid ${accent}` } : {}]}>
          {mainContent}
        </View>
      </Page>
    </Document>
  );
}

function ThreeDHeading({ children }: { children: React.ReactNode }) {
  return <Text style={styles.threeDHeading}>{children}</Text>;
}

function ThreeDTimelineItem({
  date,
  title,
  subtitle,
  body,
  data
}: {
  date: string;
  title: string;
  subtitle?: string;
  body: string;
  data: ResumeData;
}) {
  return (
    <View style={styles.threeDTimelineItem}>
      <View style={styles.threeDDot} />
      <Text style={styles.threeDDate}>{date || "2014 - 2016"}</Text>
      <Text style={[styles.threeDItemTitle, { color: getPdfTextColor(data), fontWeight: 700 }]}>{title}</Text>
      {subtitle ? <Text style={styles.threeDItemSubtitle}>{subtitle}</Text> : null}
      <Text style={[styles.threeDMuted, { marginTop: 4, color: getPdfTextColor(data) }]}>{body}</Text>
    </View>
  );
}

function ThreeDTemplatePdf({ data }: { data: ResumeData }) {
  const contact = [
    { marker: "P", value: data.personalInfo.phone || "000.1234.5678" },
    { marker: "E", value: data.personalInfo.email || "info@example.com" },
    { marker: "W", value: data.personalInfo.website || data.personalInfo.linkedin || "www.yourwebsite.com" }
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

  const fallbackExperiences = [
    {
      id: "exp-1",
      role: "Enter Your Job Position / Title",
      company: "Company Name Here",
      startDate: "2014",
      endDate: "2016",
      bullets: ["Lorem ipsum dolor sit amet, consectetur adipiscing elit. Add concise achievement bullets that describe your impact."]
    },
    {
      id: "exp-2",
      role: "Enter Your Job Position / Title",
      company: "Company Name Here",
      startDate: "2014",
      endDate: "2016",
      bullets: ["Lorem ipsum dolor sit amet, consectetur adipiscing elit. Add concise achievement bullets that describe your impact."]
    },
    {
      id: "exp-3",
      role: "Enter Your Job Position / Title",
      company: "Company Name Here",
      startDate: "2014",
      endDate: "2016",
      bullets: ["Lorem ipsum dolor sit amet, consectetur adipiscing elit. Add concise achievement bullets that describe your impact."]
    }
  ];
  const fallbackEducation = [
    {
      id: "edu-1",
      degree: "University / Institution Name",
      school: "Lorem ipsum dolor sit amet",
      startDate: "2014",
      endDate: "2016",
      location: ""
    },
    {
      id: "edu-2",
      degree: "University / Institution Name",
      school: "Lorem ipsum dolor sit amet",
      startDate: "2014",
      endDate: "2016",
      location: ""
    }
  ];

  return (
    <Document title={`${data.personalInfo.fullName || "Resume"} Resume`}>
      <Page size="A4" wrap={false} style={[styles.threeDPage, { fontFamily: getPdfFont(data, "3d-template"), fontWeight: getPdfWeight(data), color: getPdfTextColor(data) }]}>
        <View style={styles.threeDWrap}>
          <View style={styles.threeDSidebar}>
            <View style={styles.threeDPhotoWrap}>
              <View style={styles.threeDPhotoInner}>
                {data.personalInfo.photo ? (
                  <Image src={data.personalInfo.photo} style={styles.threeDPhoto} />
                ) : (
                  <Text style={{ color: "#ffffff", fontSize: 30, fontWeight: 700 }}>{(firstName[0] || "R").toUpperCase()}</Text>
                )}
              </View>
            </View>

            <View>
              <ThreeDHeading>About Me</ThreeDHeading>
              <Text style={[styles.threeDMuted, { color: getPdfTextColor(data) }]}>
                {data.summary || "Lorem ipsum is simply dummy text of the printing and typesetting industry. Build a short profile here to introduce your strengths and career focus."}
              </Text>
            </View>

            <View style={styles.threeDSection}>
              <ThreeDHeading>Contact Info</ThreeDHeading>
              {contact.map((item) => (
                <View key={item.marker} style={styles.threeDContactRow}>
                  <Text style={styles.threeDContactIcon}>{item.marker}</Text>
                  <Text style={{ color: getPdfTextColor(data), fontSize: 7 }}>{item.value}</Text>
                </View>
              ))}
            </View>

            <View style={styles.threeDSection}>
              <ThreeDHeading>Pro Skill</ThreeDHeading>
              {skills.map((skill, index) => (
                <View key={skill}>
                  <Text style={{ fontSize: 6.8, fontWeight: 700, textTransform: "uppercase", color: "#5c646a" }}>{skill}</Text>
                  <View style={styles.threeDSkillTrack}>
                    <View style={[styles.threeDSkillFill, { width: skillWidths[index] ?? "76%" }]} />
                  </View>
                </View>
              ))}
            </View>

            <View style={styles.threeDSection}>
              <ThreeDHeading>References</ThreeDHeading>
              {fallbackReferences.map((item) => (
                <View key={item.id} style={{ marginBottom: 6 }}>
                  <Text style={{ fontSize: 7, fontWeight: 700, textTransform: "uppercase", color: "#24292d" }}>
                    {item.name || "Reference Name"}
                  </Text>
                  <Text style={[styles.threeDMuted, { fontSize: 7 }]}>{item.relation || "Company Name"}</Text>
                  <Text style={[styles.threeDMuted, { fontSize: 7 }]}>{item.contact || "P: 000.1234.5678"}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.threeDMain}>
            <View style={styles.threeDNameRibbon}>
              <Text style={styles.threeDName}>
                {firstName} <Text style={{ fontWeight: 400, color: "#cbd5d9" }}>{lastName}</Text>
              </Text>
              <Text style={styles.threeDHeadline}>{data.personalInfo.headline || "Graphics Designer"}</Text>
            </View>

            <View>
              <ThreeDHeading>Work Experience</ThreeDHeading>
              {(experiences.length ? experiences : fallbackExperiences).map((item) => (
                <ThreeDTimelineItem
                  key={item.id}
                  date={[item.startDate, "current" in item && item.current ? "Present" : item.endDate].filter(Boolean).join(" - ")}
                  title={item.role || "Enter Your Job Position / Title"}
                  subtitle={item.company || "Company Name Here"}
                  body={item.bullets.filter(Boolean).slice(0, 2).join(" ") || "Add impact-focused achievement bullets."}
                  data={data}
                />
              ))}
            </View>

            <View style={{ marginTop: 12 }}>
              <ThreeDHeading>Education</ThreeDHeading>
              {(education.length ? education : fallbackEducation).map((item) => (
                <ThreeDTimelineItem
                  key={item.id}
                  date={[item.startDate, item.endDate].filter(Boolean).join(" - ")}
                  title={item.degree || "University / Institution Name"}
                  subtitle={item.school || "Lorem ipsum dolor sit amet"}
                  body={[item.location, item.endDate].filter(Boolean).join(" | ") || "Consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore."}
                  data={data}
                />
              ))}
            </View>
          </View>
        </View>
      </Page>
    </Document>
  );
}

function CorporateSideSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.corporateSideSection}>
      <Text style={styles.corporateSideHeading}>{title}</Text>
      <View>{children}</View>
    </View>
  );
}

function CorporateMainSection({ title, children, data }: { title: string; children: React.ReactNode; data: ResumeData }) {
  return (
    <View style={styles.corporateMainSection}>
      <Text style={[styles.corporateMainHeading, { color: getPdfHeadingColor(data), fontWeight: 700 }]}>{title}</Text>
      <View>{children}</View>
    </View>
  );
}

function CorporateResume({ data }: { data: ResumeData }) {
  const layout: ResumeLayout = "corporate";
  const details = [data.personalDetails?.nationality, data.personalDetails?.visaStatus, data.personalDetails?.drivingLicense]
    .filter(Boolean) as string[];
  const isMain = (section: Parameters<typeof isResumeSectionInPlacement>[1]) =>
    isResumeSectionInPlacement(layout, section, "main");
  const isSidebar = (section: Parameters<typeof isResumeSectionInPlacement>[1]) =>
    isResumeSectionInPlacement(layout, section, "sidebar");

  return (
    <Document title={`${data.personalInfo.fullName || "Resume"} Resume`}>
      <Page size="A4" style={[styles.corporatePage, { color: getPdfTextColor(data), fontFamily: getPdfFont(data, "corporate"), fontWeight: getPdfWeight(data) }]}>
        <View style={[styles.corporateSidebar, { backgroundColor: getPdfAccent(data) }]}>
          {data.personalInfo.photo ? <Image src={data.personalInfo.photo} style={styles.corporatePhoto} /> : null}
          <Text style={styles.corporateEyebrow}>Corporate Resume</Text>
          <Text style={styles.corporateName}>{data.personalInfo.fullName || "Candidate Name"}</Text>
          <Text style={styles.corporateHeadline}>{data.personalInfo.headline || "Target Role"}</Text>

          <CorporateSideSection title="Contact">
            {getPdfContactItems(data)
              .map((item) => (
                <Text key={item} style={styles.corporateSideText}>
                  {item}
                </Text>
              ))}
          </CorporateSideSection>

          {data.skills.length ? (
            <CorporateSideSection title="Skills">
              {data.skills.map((skill) => (
                <Text key={skill} style={styles.corporateSideText}>
                  {skill}
                </Text>
              ))}
            </CorporateSideSection>
          ) : null}

          {isSidebar("education") && data.education.length ? (
            <CorporateSideSection title="Education">
              {data.education.map((item) => (
                <View key={item.id} style={{ marginBottom: 4 }}>
                  <Text style={{ color: "#ffffff", fontWeight: 700 }}>{item.degree || "Degree"}</Text>
                  <Text style={styles.corporateSideText}>{item.school || "School"}</Text>
                </View>
              ))}
            </CorporateSideSection>
          ) : null}

          {isSidebar("languages") && data.languages.length ? (
            <CorporateSideSection title="Languages">
              <PdfLanguageList data={data} inverse compact />
            </CorporateSideSection>
          ) : null}

          {isSidebar("hobbies") && data.hobbies?.length ? (
            <CorporateSideSection title="Hobbies">
              <Text style={styles.corporateSideText}>{data.hobbies.join(" | ")}</Text>
            </CorporateSideSection>
          ) : null}

          {isSidebar("personalDetails") && details.length ? (
            <CorporateSideSection title="Details">
              {details.map((item) => (
                <Text key={item} style={styles.corporateSideText}>
                  {item}
                </Text>
              ))}
            </CorporateSideSection>
          ) : null}
          {isSidebar("signature") ? <Signature data={data} /> : null}
        </View>

        <View style={styles.corporateMain}>
          <CorporateMainSection title="Summary" data={data}>
            <Text style={[styles.corporateBody, { color: getPdfTextColor(data) }]}>{data.summary}</Text>
          </CorporateMainSection>

          {isMain("education") ? <Education data={data} /> : null}

          <CorporateMainSection title="Work Experience" data={data}>
            {data.experience.map((item) => (
              <View key={item.id} style={{ marginBottom: 6 }}>
                <Text style={[styles.corporateRole, { color: getPdfTextColor(data), fontWeight: 700 }]}>{item.role}</Text>
                <Text style={[styles.corporateCompany, { color: getPdfTextColor(data), fontWeight: 700 }]}>{item.company}</Text>
                <Text style={{ color: "#64748b", marginTop: 1 }}>
                  {[item.location, item.startDate, item.current ? "Present" : item.endDate].filter(Boolean).join(" | ")}
                </Text>
                {item.bullets.filter(Boolean).map((bullet) => (
                  <Text key={bullet} style={[styles.bullet, styles.corporateBody, { color: getPdfTextColor(data) }]}>
                    - {bullet}
                  </Text>
                ))}
              </View>
            ))}
          </CorporateMainSection>

          {data.projects.length ? (
            <CorporateMainSection title="Projects" data={data}>
              {data.projects.map((project) => (
                <View key={project.id} style={{ marginBottom: 5 }}>
                  <Text style={[styles.rowTitle, { color: getPdfTextColor(data), fontWeight: 700 }]}>{project.name}</Text>
                  <Text style={[styles.corporateBody, { color: getPdfTextColor(data) }]}>{project.description}</Text>
                </View>
              ))}
            </CorporateMainSection>
          ) : null}

          {isMain("certifications") && data.certifications.length ? (
            <CorporateMainSection title="Certifications" data={data}>
              {data.certifications.map((item) => (
                <View key={item.id} style={{ marginBottom: 4 }}>
                  <Text style={[styles.rowTitle, { color: getPdfTextColor(data), fontWeight: 700 }]}>{item.name}</Text>
                  <Text style={[styles.corporateBody, { color: getPdfTextColor(data) }]}>{[item.issuer, item.issuedAt].filter(Boolean).join(" | ")}</Text>
                </View>
              ))}
            </CorporateMainSection>
          ) : null}

          {isMain("customSections") ? (data.customSections ?? []).map((section) => (
            <CorporateMainSection key={section.id} title={section.title} data={data}>
              {section.fields.map((field) => (
                <Text key={field.id} style={[styles.corporateBody, { color: getPdfTextColor(data), marginBottom: 2 }]}>
                  <Text style={{ fontWeight: 700 }}>{field.label}: </Text>
                  {field.value}
                </Text>
              ))}
            </CorporateMainSection>
          )) : null}

          <CorporateMainSection title="Declaration" data={data}>
            <Text style={[styles.corporateBody, { color: getPdfTextColor(data) }]}>
              I hereby confirm that the above-mentioned information is correct to the best of my knowledge.
            </Text>
          </CorporateMainSection>
        </View>
      </Page>
    </Document>
  );
}

function ExecutiveResume({ data }: { data: ResumeData }) {
  const layout: ResumeLayout = "executive";
  const isMain = (section: Parameters<typeof isResumeSectionInPlacement>[1]) =>
    isResumeSectionInPlacement(layout, section, "main");
  const isSidebar = (section: Parameters<typeof isResumeSectionInPlacement>[1]) =>
    isResumeSectionInPlacement(layout, section, "sidebar");

  return (
    <Document title={`${data.personalInfo.fullName || "Resume"} Resume`}>
      <Page size="A4" style={[styles.executivePage, { color: getPdfTextColor(data), fontFamily: getPdfFont(data, "executive"), fontWeight: getPdfWeight(data) }]}>
        <View style={[styles.executiveHeader, { backgroundColor: getPdfAccent(data) }]}>
          {data.personalInfo.photo ? <Image src={data.personalInfo.photo} style={styles.corporatePhoto} /> : null}
          <View>
            <Text style={[styles.corporateName, { fontSize: 26 }]}>{data.personalInfo.fullName || "Candidate Name"}</Text>
            <Text style={styles.corporateHeadline}>{data.personalInfo.headline || "Target Role"}</Text>
            <Text style={{ color: "#cbd5e1" }}>
              {getPdfContactItems(data).join(" | ")}
            </Text>
          </View>
        </View>

        <View style={styles.executiveBody}>
          <View style={styles.executiveMain}>
            <Section title="Career Objective" data={data}>
            <Text style={{ color: getPdfTextColor(data) }}>{data.summary}</Text>
            </Section>
            <Experience data={data} />
            {isMain("education") ? <Education data={data} /> : null}
            {isMain("projects") ? <Projects data={data} /> : null}
            {isMain("certifications") ? <Certifications data={data} /> : null}
            {isMain("customSections") ? <CustomSections data={data} /> : null}
          </View>
          <View style={styles.executiveSide}>
            {isSidebar("skills") ? <Skills data={data} /> : null}
            {isSidebar("hobbies") ? <Hobbies data={data} /> : null}
            {isSidebar("education") ? <Education data={data} /> : null}
            {isSidebar("certifications") ? <Certifications data={data} /> : null}
            {isSidebar("languages") ? <Languages data={data} /> : null}
            {isSidebar("personalDetails") ? <PersonalDetails data={data} /> : null}
            {isSidebar("signature") ? <Signature data={data} /> : null}
          </View>
        </View>
      </Page>
    </Document>
  );
}

function UaeGulfResume({ data }: { data: ResumeData }) {
  const layout: ResumeLayout = "uae-gulf";
  const accent = getPdfAccent(data);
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
  const experience = data.experience.length ? data.experience : [
    {
      id: "exp",
      role: "Target Role",
      company: "Company",
      location: "Dubai, UAE",
      startDate: "2024",
      bullets: ["Add achievement bullets that match UAE employer expectations."]
    }
  ];

  return (
    <Document title={`${data.personalInfo.fullName || "Resume"} Resume`}>
      <Page size="A4" wrap={false} style={{ padding: 0, fontFamily: getPdfFont(data, layout), fontSize: 8.9, color: getPdfTextColor(data), lineHeight: 1.3 }}>
        <View style={{ flexDirection: "row", minHeight: 842 }}>
          <View style={{ width: 196, backgroundColor: "#0b2f2a", color: "#ffffff", paddingTop: 28, paddingHorizontal: 20, paddingBottom: 24 }}>
            <View style={{ height: 4, backgroundColor: accent, marginHorizontal: -20, marginTop: -28, marginBottom: 24 }} />
            {data.personalInfo.photo ? <Image src={data.personalInfo.photo} style={{ width: 66, height: 66, borderRadius: 8, objectFit: "cover", marginBottom: 10 }} /> : null}
            <Text style={{ fontSize: 7.8, fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", marginBottom: 5 }}>CV</Text>
            <Text style={{ fontSize: 22, fontWeight: 700, lineHeight: 1.05, textTransform: "uppercase", color: "#ffffff" }}>{data.personalInfo.fullName || "Candidate Name"}</Text>

            <View style={{ marginTop: 24 }}>
              <Text style={{ fontSize: 9.5, fontWeight: 700, textTransform: "uppercase", borderBottom: "1px solid #2f5b54", paddingBottom: 4, marginBottom: 8 }}>Contact</Text>
              {getPdfContactItems(data).map((item) => (
                <Text key={item} style={{ color: "#dbeafe", marginBottom: 4 }}>{item}</Text>
              ))}
            </View>

            <View style={{ marginTop: 22 }}>
              <Text style={{ fontSize: 9.5, fontWeight: 700, textTransform: "uppercase", borderBottom: "1px solid #2f5b54", paddingBottom: 4, marginBottom: 8 }}>Details</Text>
              {(details.length ? details : [["Nationality", "Add nationality"], ["Visa status", "Add visa status"], ["Driving license", "UAE / GCC license"]]).map(([label, value]) => (
                <View key={label} style={{ marginBottom: 8 }}>
                  <Text style={{ fontSize: 7.8, color: "#94a3b8", textTransform: "uppercase" }}>{label}</Text>
                  <Text style={{ color: "#ffffff" }}>{value}</Text>
                </View>
              ))}
            </View>

            <View style={{ marginTop: 22 }}>
              <Text style={{ fontSize: 9.5, fontWeight: 700, textTransform: "uppercase", borderBottom: "1px solid #2f5b54", paddingBottom: 4, marginBottom: 8 }}>Languages</Text>
              {languages.slice(0, 4).map((item) => (
                <Text key={item.id} style={{ color: "#ffffff", marginBottom: 4 }}>{item.name} - {item.proficiency}</Text>
              ))}
            </View>

            <View style={{ marginTop: 22 }}>
              <Text style={{ fontSize: 9.5, fontWeight: 700, textTransform: "uppercase", borderBottom: "1px solid #2f5b54", paddingBottom: 4, marginBottom: 8 }}>Core Skills</Text>
              {(data.skills.length ? data.skills : ["Customer Service", "Operations", "MS Office", "Communication"]).slice(0, 10).map((skill) => (
                <Text key={skill} style={{ color: "#ffffff", marginBottom: 4 }}>- {skill}</Text>
              ))}
            </View>
          </View>

          <View style={{ flex: 1, paddingHorizontal: 28, paddingVertical: 30 }}>
            <View style={{ borderBottom: `1px solid ${accent}`, paddingBottom: 14 }}>
              <Text style={{ color: accent, fontSize: 11, fontWeight: 700, textTransform: "uppercase" }}>{data.personalInfo.headline || "Target Role"}</Text>
              <Text style={{ marginTop: 8, fontSize: 9.8, lineHeight: 1.45, color: getPdfTextColor(data) }}>{data.summary || "A concise UAE-ready professional profile will appear here."}</Text>
            </View>

            <View style={{ marginTop: 18 }}>
              <Text style={[styles.heading, { color: getPdfHeadingColor(data), borderBottom: "1px solid #cbd5e1" }]}>UAE / GCC Experience</Text>
              {experience.slice(0, 3).map((item) => (
                <View key={item.id} style={{ marginTop: 8, paddingLeft: 10, borderLeft: `2px solid ${accent}` }}>
                  <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 12 }}>
                    <View>
                      <Text style={[styles.rowTitle, { color: getPdfTextColor(data), fontWeight: 700 }]}>{item.role || "Role"}</Text>
                      <Text style={{ color: "#64748b", marginTop: 2 }}>{[item.company || "Company", item.location].filter(Boolean).join(" | ")}</Text>
                    </View>
                    <Text style={{ color: "#64748b", fontSize: 8 }}>
                      {[item.startDate, item.current ? "Present" : item.endDate].filter(Boolean).join(" - ")}
                    </Text>
                  </View>
                  {item.bullets.filter(Boolean).slice(0, 2).map((bullet) => (
                    <Text key={bullet} style={[styles.bullet, { color: getPdfTextColor(data) }]}>- {bullet}</Text>
                  ))}
                </View>
              ))}
            </View>

            <View style={{ marginTop: 16, flexDirection: "row", gap: 18 }}>
              <View style={{ width: "50%" }}>
                <Education data={data} />
                <PersonalDetails data={data} />
              </View>
              <View style={{ width: "50%" }}>
                <Certifications data={data} />
                <Signature data={data} />
              </View>
            </View>
          </View>
        </View>
      </Page>
    </Document>
  );
}

function PdfCircleLabel({
  label,
  accent,
  inverse = false
}: {
  label: string;
  accent: string;
  inverse?: boolean;
}) {
  return (
    <Text
      style={{
        width: 18,
        height: 18,
        borderRadius: 9,
        backgroundColor: inverse ? "#ffffff" : accent,
        color: inverse ? "#303030" : "#ffffff",
        fontSize: 8,
        fontWeight: 700,
        textAlign: "center",
        paddingTop: 5
      }}
    >
      {label}
    </Text>
  );
}

function PdfSkillBars({ data, accent }: { data: ResumeData; accent: string }) {
  const skills = (data.skills.length ? data.skills : ["Adobe Photoshop", "Microsoft Word", "HTML-S/CSS-3", "Adobe Illustrator", "Microsoft Powerpoint"]).slice(0, 6);
  const widths = [58, 58, 58, 58, 58, 52];

  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
      {skills.map((skill, index) => (
        <View key={skill} style={{ width: 160, flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 4 }}>
          <Text style={{ width: 72, fontSize: 7.4, fontWeight: 700, color: "#2f3033" }}>{skill}</Text>
          <View style={{ width: 70, height: 11, borderRadius: 2, backgroundColor: "#d7d7d7" }}>
            <View style={{ width: widths[index] ?? 54, height: 3, borderRadius: 2, backgroundColor: accent }} />
          </View>
        </View>
      ))}
    </View>
  );
}

function PremiumBaxterPdf({ data }: { data: ResumeData }) {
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
  const nameParts = (data.personalInfo.fullName || "BRIAN R. BAXTER").trim().split(/\s+/);
  const lastName = nameParts.pop() || "BAXTER";
  const firstName = nameParts.join(" ") || "BRIAN R.";

  return (
    <Document title={`${data.personalInfo.fullName || "Resume"} Resume`}>
      <Page size="A4" wrap={false} style={{ padding: 0, fontFamily: getPdfFont(data, "premium-baxter"), fontSize: 9, color: "#303030", position: "relative" }}>
        <View style={{ position: "absolute", left: 0, top: 0, width: 230, height: 235, backgroundColor: accent }} />
        <View style={{ position: "absolute", left: 0, top: 230, width: 230, height: 612, backgroundColor: "#303030" }} />
        <View style={{ position: "absolute", left: 230, top: 0, bottom: 0, width: 1.4, backgroundColor: "#303030" }} />
        <View style={{ position: "absolute", left: 0, top: 0, width: 230, height: 842, paddingTop: 70, paddingHorizontal: 34, color: "#ffffff" }}>
          <View style={{ width: 132, height: 132, borderRadius: 66, border: "6px solid #ffffff", backgroundColor: "#eeeeee", alignSelf: "center", marginBottom: 46, overflow: "hidden", alignItems: "center", justifyContent: "center" }}>
            {data.personalInfo.photo ? <Image src={data.personalInfo.photo} style={{ width: 128, height: 128, borderRadius: 60, objectFit: "cover" }} /> : <Text style={{ fontSize: 34, fontWeight: 700, color: "#303030" }}>{firstName[0]}</Text>}
          </View>
          <View style={{ position: "absolute", left: 38, top: 250, bottom: 0, width: 1, backgroundColor: "#595959" }} />
          <BaxterSideSection title="CONTACT ME" label="C" accent={accent}>
            {contact.map((item) => <Text key={item} style={{ marginBottom: 8, color: "#f6f6f6" }}>{item}</Text>)}
          </BaxterSideSection>
          <BaxterSideSection title="REFERENCES" label="R" accent={accent} divider>
            {references.map((item) => (
              <View key={item.id} style={{ marginBottom: 13 }}>
                <Text style={{ fontSize: 10.5, fontWeight: 700, color: "#ffffff" }}>{item.name}</Text>
                <Text style={{ marginTop: 5, color: "#f0f0f0" }}>{item.relation}</Text>
                <Text style={{ color: "#f0f0f0" }}>{item.contact}</Text>
              </View>
            ))}
          </BaxterSideSection>
          <BaxterSideSection title="EDUCATION" label="E" accent={accent}>
            {education.map((item) => (
              <View key={item.id} style={{ marginBottom: 12 }}>
                <Text style={{ fontSize: 10.5, fontWeight: 700, color: "#ffffff" }}>{item.school}</Text>
                <Text style={{ marginTop: 5, color: "#f0f0f0" }}>{item.degree}</Text>
                <Text style={{ color: "#f0f0f0" }}>{[item.startDate, item.endDate].filter(Boolean).join(" - ")}</Text>
              </View>
            ))}
          </BaxterSideSection>
        </View>
        <View style={{ marginLeft: 230, paddingTop: 88, paddingHorizontal: 54 }}>
          <View style={{ marginHorizontal: -54, backgroundColor: "#f0f0f0", paddingVertical: 30, paddingLeft: 54, marginBottom: 48 }}>
            <Text style={{ fontSize: 27, fontWeight: 700, color: "#303030" }}>
              {firstName.toUpperCase()} <Text style={{ color: accent }}>{lastName.toUpperCase()}</Text>
            </Text>
            <Text style={{ marginTop: 6, fontSize: 13, letterSpacing: 2, color: "#3f3f3f" }}>{data.personalInfo.headline || "GRAPHIC & WEB DESIGNER"}</Text>
          </View>
          <PremiumMainHeading label="A" title="ABOUT ME" accent={accent} />
          <Text style={{ marginTop: 20, fontSize: 10.5, lineHeight: 1.55, color: "#444444" }}>{data.summary || "Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s."}</Text>
          <View style={{ marginTop: 52 }}>
            <PremiumMainHeading label="J" title="JOB EXPERIENCE" accent={accent} />
            {experience.map((item) => (
              <View key={item.id} style={{ marginTop: 20 }}>
                <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 12 }}>
                  <View>
                    <Text style={{ fontSize: 12.2, fontWeight: 700 }}>{item.role}</Text>
                    <Text style={{ fontSize: 10.5, fontFamily: "Helvetica-Oblique" }}>{[item.company, item.location].filter(Boolean).join(" / ")}</Text>
                  </View>
                  <Text style={{ fontSize: 10, fontWeight: 700 }}>{[item.startDate, item.current ? "Present" : item.endDate].filter(Boolean).join(" -")}</Text>
                </View>
                <Text style={{ marginTop: 10, fontSize: 9.5, lineHeight: 1.5, color: "#444444" }}>{item.bullets.filter(Boolean).slice(0, 1).join(" ")}</Text>
              </View>
            ))}
          </View>
          <View style={{ marginTop: 54 }}>
            <PremiumMainHeading label="S" title="SKILLS" accent={accent} />
            <View style={{ marginTop: 24 }}>
              <PdfSkillBars data={data} accent={accent} />
            </View>
          </View>
        </View>
      </Page>
    </Document>
  );
}

function BaxterSideSection({ title, label, accent, divider = false, children }: { title: string; label: string; accent: string; divider?: boolean; children: React.ReactNode }) {
  return (
    <View style={{ marginTop: 18, position: "relative" }}>
      <View style={{ position: "absolute", left: -2, top: 4, width: 7, height: 28, borderRadius: 4, backgroundColor: accent }} />
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginLeft: 16, marginBottom: 16 }}>
        <PdfCircleLabel label={label} accent={accent} inverse />
        <Text style={{ fontSize: 18, fontWeight: 700, color: "#ffffff" }}>{title}</Text>
      </View>
      <View style={[{ marginLeft: 20, fontSize: 10.2, lineHeight: 1.45 }, divider ? { borderTop: "1px dashed #ffffff", borderBottom: "1px dashed #ffffff", paddingVertical: 16 } : {}]}>
        {children}
      </View>
    </View>
  );
}

function PremiumMainHeading({ label, title, accent }: { label: string; title: string; accent: string }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 9 }}>
      <PdfCircleLabel label={label} accent={accent} />
      <Text style={{ fontSize: 18.5, fontWeight: 700, color: "#303030" }}>{title}</Text>
    </View>
  );
}

function PremiumTaylorPdf({ data, variant }: { data: ResumeData; variant: "mono" | "teal" }) {
  const teal = variant === "teal";
  const accent = teal ? "#08a99f" : "#303030";
  const sideBg = teal ? "#dcefed" : "#303030";
  const sideText = teal ? "#303030" : "#ffffff";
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
  const hobbies = (data.hobbies.length ? data.hobbies.map((item) => item.toUpperCase()) : ["READING BOOKS", "TRAVELING", "PLAYING CHESS"]).slice(0, 3);
  const pagePadding = teal ? 18 : 0;

  return (
    <Document title={`${data.personalInfo.fullName || "Resume"} Resume`}>
      <Page size="A4" wrap={false} style={{ padding: pagePadding, border: teal ? "10px solid #08a99f" : undefined, fontFamily: getPdfFont(data, teal ? "premium-taylor-teal" : "premium-taylor-mono"), fontSize: 9, color: "#303030" }}>
        <View style={{ flexDirection: "row", height: teal ? 786 : 842 }}>
          <View style={{ width: 245, backgroundColor: sideBg, color: sideText, paddingTop: 46, paddingHorizontal: 30, position: "relative" }}>
            <Text style={{ textAlign: "center", fontSize: 25, fontWeight: 700, color: sideText }}>{data.personalInfo.fullName || "NOEL TAYLOR"}</Text>
            <Text style={{ textAlign: "center", marginTop: 6, fontSize: 12, letterSpacing: 2.1, color: sideText }}>{data.personalInfo.headline || "GRAPHIC & WEB DESIGNER"}</Text>
            <View style={{ alignSelf: "center", width: 156, height: 156, borderRadius: 78, border: "7px solid #ffffff", backgroundColor: "#eeeeee", marginTop: 26, alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
              {data.personalInfo.photo ? <Image src={data.personalInfo.photo} style={{ width: 142, height: 142, borderRadius: 71, objectFit: "cover" }} /> : <Text style={{ fontSize: 36, fontWeight: 700, color: "#303030" }}>N</Text>}
            </View>
            <TaylorSideSection title="CONTACT ME" label="C" accent={accent} inverse={!teal} centered={teal}>
              <Text>{data.personalInfo.phone || "+1-718-310-5588"}</Text>
              <Text>{data.personalInfo.website || data.personalInfo.email || "www.yourwebsite.com"}</Text>
              <Text>{data.personalInfo.location || "769 PrudenceLincoln Park, MI"}</Text>
            </TaylorSideSection>
            {teal ? <View style={{ height: 1, backgroundColor: "#303030", marginVertical: 20 }} /> : null}
            <TaylorSideSection title="EDUCATION" label="E" accent={accent} inverse={!teal} centered={teal}>
              {education.map((item) => (
                <View key={item.id} style={{ marginBottom: 12 }}>
                  <Text style={{ fontSize: 11, fontWeight: 700 }}>{item.school}</Text>
                  <Text style={{ marginTop: 4 }}>{item.degree}</Text>
                  <Text>{[item.startDate, item.endDate].filter(Boolean).join(" - ")}</Text>
                </View>
              ))}
            </TaylorSideSection>
            {teal ? <View style={{ height: 1, backgroundColor: "#303030", marginVertical: 20 }} /> : null}
            <TaylorSideSection title="REFERENCES" label="R" accent={accent} inverse={!teal} centered={teal}>
              {references.map((item) => (
                <View key={item.id} style={{ marginBottom: 11 }}>
                  <Text style={{ fontSize: 11, fontWeight: 700 }}>{item.name}</Text>
                  <Text style={{ marginTop: 4 }}>{item.relation}</Text>
                  <Text>{item.contact}</Text>
                </View>
              ))}
            </TaylorSideSection>
          </View>
          <View style={{ flex: 1, paddingTop: 52, paddingHorizontal: 44, borderLeft: teal ? "2px solid #303030" : undefined }}>
            <PremiumMainHeading label="A" title="ABOUT ME" accent={accent} />
            <Text style={{ marginTop: 22, fontSize: 10.6, lineHeight: 1.6, color: "#444444" }}>{data.summary || "Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type."}</Text>
            <TaylorDivider teal={teal} />
            <PremiumMainHeading label="J" title="JOB EXPERIENCE" accent={accent} />
            {experience.map((item) => (
              <View key={item.id} style={{ marginTop: 20 }}>
                <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 12 }}>
                  <View>
                    <Text style={{ fontSize: 12, fontWeight: 700 }}>{item.role}</Text>
                    <Text style={{ fontSize: 10.5, fontFamily: "Helvetica-Oblique" }}>{[item.company, item.location].filter(Boolean).join(" / ")}</Text>
                  </View>
                  <Text style={{ fontSize: 10, fontWeight: 700 }}>{[item.startDate, item.current ? "Present" : item.endDate].filter(Boolean).join(" -")}</Text>
                </View>
                <Text style={{ marginTop: 10, fontSize: 9.4, lineHeight: 1.5, color: "#444444" }}>{item.bullets.filter(Boolean).slice(0, 1).join(" ")}</Text>
              </View>
            ))}
            <TaylorDivider teal />
            <PremiumMainHeading label="S" title="SKILLS" accent={accent} />
            <View style={{ marginTop: 22 }}>
              <PdfSkillBars data={data} accent={accent} />
            </View>
            <TaylorDivider teal />
            <View style={{ flexDirection: "row", gap: 28 }}>
              <View style={{ width: 160 }}>
                <PremiumMainHeading label="L" title="LANGUAGE" accent={accent} />
                <View style={{ marginTop: 18 }}>
                  <PdfLanguageList data={data} languages={languages} compact />
                </View>
              </View>
              <View style={{ width: 150 }}>
                <PremiumMainHeading label="H" title="HOBBIES" accent={accent} />
                <View style={{ marginTop: 18 }}>
                  {hobbies.map((item) => <Text key={item} style={{ marginBottom: 9, fontSize: 10, fontWeight: 700 }}><Text style={{ color: teal ? accent : "#303030" }}>•</Text> {item}</Text>)}
                </View>
              </View>
            </View>
          </View>
        </View>
      </Page>
    </Document>
  );
}

function TaylorSideSection({ title, label, accent, inverse, centered, children }: { title: string; label: string; accent: string; inverse: boolean; centered: boolean; children: React.ReactNode }) {
  return (
    <View style={{ marginTop: 34, alignItems: centered ? "center" : "flex-start" }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 15 }}>
        <PdfCircleLabel label={label} accent={accent} inverse={inverse} />
        <Text style={{ fontSize: 18, fontWeight: 700 }}>{title}</Text>
      </View>
      <View style={{ fontSize: 10.2, lineHeight: 1.45, textAlign: centered ? "center" : "left" }}>{children}</View>
    </View>
  );
}

function TaylorDivider({ teal }: { teal: boolean }) {
  return <View style={{ height: 1, backgroundColor: "#303030", marginVertical: teal ? 28 : 34 }} />;
}

function PoliticalResume({ data }: { data: ResumeData }) {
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
    <Document title={`${data.personalInfo.fullName || "Resume"} CV`}>
      <Page size="A4" wrap={false} style={{ padding: 0, fontFamily: getPdfFont(data, "political"), fontSize: 9, color: getPdfTextColor(data), lineHeight: 1.35 }}>
        <View style={{ flexDirection: "row", height: 6 }}>
          <View style={{ flex: 1, backgroundColor: navy }} />
          <View style={{ flex: 1, backgroundColor: gold }} />
          <View style={{ flex: 1, backgroundColor: red }} />
        </View>

        <View style={{ backgroundColor: navy, color: "#ffffff", paddingHorizontal: 34, paddingVertical: 26, flexDirection: "row", gap: 18 }}>
          {data.personalInfo.photo ? (
            <Image src={data.personalInfo.photo} style={{ width: 80, height: 80, objectFit: "cover", border: "2px solid #ffffff" }} />
          ) : null}
          <View style={{ flex: 1 }}>
            <Text style={{ marginTop: 6, fontSize: 27, fontWeight: 700, textTransform: "uppercase", lineHeight: 1.05 }}>
              {data.personalInfo.fullName || "Candidate Name"}
            </Text>
            <Text style={{ marginTop: 6, fontSize: 10, fontWeight: 700, textTransform: "uppercase", color: "#dbeafe" }}>
              {political.currentPosition || data.personalInfo.headline || "Candidate / Elected Official / Public Leader"}{political.applyingPosition ? `\nApplying for: ${displayPoliticalPosition(political)}` : ""}
            </Text>
            <Text style={{ marginTop: 8, color: "#e5e7eb" }}>{getPdfContactItems(data).join(" | ")}</Text>
          </View>
        </View>

        <View style={{ flexDirection: "row", gap: 24, paddingHorizontal: 34, paddingVertical: 24 }}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.heading, { color: navy, borderBottom: `2px solid ${gold}` }]}>Personal Statement</Text>
            <Text style={{ marginTop: 6, fontSize: 9.6, lineHeight: 1.45 }}>
              {political.personalStatement ||
                data.summary ||
                "As a socially conscious public leader, I am devoted to advocating for justice, community welfare, and democratic reform. My commitment to grassroots leadership continues to drive my political and social engagement at home and abroad."}
            </Text>

            <Text style={[styles.heading, { color: navy, borderBottom: `2px solid ${gold}`, marginTop: 18 }]}>Professional Experience</Text>
            {experience.slice(0, 3).map((item) => (
              <View key={item.id} style={{ marginTop: 9, paddingLeft: 10, borderLeft: `2px solid ${gold}` }}>
                <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 12 }}>
                  <View>
                    <Text style={[styles.rowTitle, { fontWeight: 700 }]}>{item.role || "Role / Office"}</Text>
                    <Text style={{ color: red, fontWeight: 700, marginTop: 2 }}>
                      {[item.company || "Party / Organisation", item.location].filter(Boolean).join(" | ")}
                    </Text>
                  </View>
                  <Text style={{ color: "#64748b", fontSize: 8 }}>
                    {[item.startDate, item.current ? "Present" : item.endDate].filter(Boolean).join(" - ")}
                  </Text>
                </View>
                {item.bullets.filter(Boolean).slice(0, 3).map((bullet) => (
                  <Text key={bullet} style={[styles.bullet, { marginTop: 3 }]}>- {bullet}</Text>
                ))}
              </View>
            ))}

            <Text style={[styles.heading, { color: navy, borderBottom: `2px solid ${gold}`, marginTop: 18 }]}>Political &amp; Social Activities</Text>
            {politicalActivities.slice(0, 5).map((activity) => (
              <View key={activity.id} style={{ marginTop: 7 }}>
                <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 12 }}>
                  <Text style={[styles.rowTitle, { fontWeight: 700, flex: 1 }]}>
                    {activity.title}
                    {activity.organisation ? <Text style={{ color: red }}> — {activity.organisation}</Text> : null}
                  </Text>
                  {activity.period ? <Text style={{ color: "#64748b", fontSize: 8 }}>{activity.period}</Text> : null}
                </View>
                {activity.description ? <Text style={{ marginTop: 2 }}>{activity.description}</Text> : null}
              </View>
            ))}

            {data.projects.length ? (
              <View>
                <Text style={[styles.heading, { color: navy, borderBottom: `2px solid ${gold}`, marginTop: 18 }]}>Key Initiatives</Text>
                {data.projects.slice(0, 3).map((project) => (
                  <View key={project.id} style={{ marginTop: 7 }}>
                    <Text style={[styles.rowTitle, { fontWeight: 700 }]}>{project.name}</Text>
                    <Text style={{ marginTop: 2 }}>{project.description}</Text>
                  </View>
                ))}
              </View>
            ) : null}

            <CustomSections data={data} />
          </View>

          <View style={{ width: 168, borderLeft: "1px solid #e2e8f0", paddingLeft: 18 }}>
            {identityDetails.length ? (
              <View style={{ marginBottom: 16 }}>
                <Text style={[styles.heading, { color: navy, borderBottom: `2px solid ${gold}` }]}>Personal Details</Text>
                {identityDetails.map(([label, value]) => (
                  <View key={label} style={{ marginTop: 6 }}>
                    <Text style={{ color: "#64748b", fontSize: 7.5, fontWeight: 700, textTransform: "uppercase" }}>{label}</Text>
                    <Text style={{ marginTop: 1 }}>{value}</Text>
                  </View>
                ))}
              </View>
            ) : null}

            <Text style={[styles.heading, { color: navy, borderBottom: `2px solid ${gold}` }]}>Policy Areas</Text>
            <View style={{ marginTop: 7 }}>
              {policyAreas.slice(0, 10).map((skill) => (
                <Text key={skill} style={{ backgroundColor: navy, color: "#ffffff", paddingHorizontal: 6, paddingVertical: 3, marginBottom: 4, fontSize: 8, fontWeight: 700 }}>
                  {skill}
                </Text>
              ))}
            </View>

            {data.education.length ? (
              <View>
                <Text style={[styles.heading, { color: navy, borderBottom: `2px solid ${gold}`, marginTop: 14 }]}>Educational Background</Text>
                {data.education.map((item) => (
                  <View key={item.id} style={{ marginTop: 6 }}>
                    <Text style={{ fontWeight: 700 }}>{item.degree || "Degree"}</Text>
                    <Text style={{ color: "#64748b", marginTop: 2 }}>{[item.school || "School", item.endDate].filter(Boolean).join(" – ")}</Text>
                  </View>
                ))}
              </View>
            ) : null}
            <Certifications data={data} />
            <Languages data={data} />
            <PersonalDetails data={data} />

            {data.references.length ? (
              <View>
                <Text style={[styles.heading, { color: navy, borderBottom: `2px solid ${gold}`, marginTop: 14 }]}>References</Text>
                {data.references.slice(0, 3).map((reference) => (
                  <View key={reference.id} style={{ marginTop: 6 }}>
                    <Text style={{ fontWeight: 700 }}>{reference.name}</Text>
                    <Text style={{ color: "#64748b", marginTop: 2 }}>{[reference.relation, reference.contact].filter(Boolean).join(" | ")}</Text>
                  </View>
                ))}
              </View>
            ) : null}

            <Signature data={data} />
          </View>
        </View>
      </Page>
    </Document>
  );
}

function NcpPoliticalResume({ data }: { data: ResumeData }) {
  const green = "#006a4e";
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
  const heading = { fontSize: 11, fontWeight: 700 as const, textTransform: "uppercase" as const, letterSpacing: 1.2, color: green, marginBottom: 6 };

  return (
    <Document title={`${data.personalInfo.fullName || "Resume"} CV`}>
      <Page size="A4" style={{ padding: 0, fontFamily: getPdfFont(data, "ncp-political"), fontSize: 9.5, color: getPdfTextColor(data), lineHeight: 1.4 }}>
        <View style={{ height: 5, backgroundColor: green }} />
        <View style={{ paddingHorizontal: 42, paddingVertical: 32 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 18, borderBottom: "1px solid #e2e8f0", paddingBottom: 18 }}>
            <View style={{ flex: 1 }}>
              <Text style={{ marginTop: 8, fontSize: 28, fontWeight: 700, lineHeight: 1.05 }}>
                {data.personalInfo.fullName || "Candidate Name"}
              </Text>
              <Text style={{ marginTop: 6, fontSize: 11, color: "#475569" }}>
                {political.currentPosition || data.personalInfo.headline || "Political Leader / Candidate"}{political.applyingPosition ? `\nApplying for: ${displayPoliticalPosition(political)}` : ""}
              </Text>
              <Text style={{ marginTop: 8, color: "#475569" }}>{getPdfContactItems(data).join("  |  ")}</Text>
            </View>
            {data.personalInfo.photo ? (
              <Image src={data.personalInfo.photo} style={{ width: 80, height: 80, borderRadius: 36, objectFit: "cover" }} />
            ) : null}
          </View>

          <View style={{ marginTop: 20 }}>
            <Text style={heading}>Personal Statement</Text>
            <Text>{political.personalStatement || data.summary || "Committed to justice, accountability, and serving the people with honesty and dedication."}</Text>
          </View>

          {political.activities?.length ? (
            <View style={{ marginTop: 18 }}>
              <Text style={heading}>Political & Social Activities</Text>
              {political.activities.slice(0, 5).map((activity) => (
                <View key={activity.id} style={{ marginBottom: 8 }}>
                  <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 12 }}>
                    <Text style={{ fontWeight: 700 }}>
                      {activity.title}
                      {activity.organisation ? ` — ${activity.organisation}` : ""}
                    </Text>
                    {activity.period ? <Text style={{ color: "#64748b" }}>{activity.period}</Text> : null}
                  </View>
                  {activity.description ? <Text style={{ color: "#475569" }}>{activity.description}</Text> : null}
                </View>
              ))}
            </View>
          ) : null}

          {data.experience.length ? (
            <View style={{ marginTop: 18 }}>
              <Text style={heading}>Experience</Text>
              {data.experience.slice(0, 3).map((item) => (
                <View key={item.id} style={{ marginBottom: 8 }}>
                  <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 12 }}>
                    <Text style={{ fontWeight: 700 }}>
                      {item.role}
                      {item.company ? ` — ${item.company}` : ""}
                    </Text>
                    <Text style={{ color: "#64748b" }}>{[item.startDate, item.current ? "Present" : item.endDate].filter(Boolean).join(" - ")}</Text>
                  </View>
                  {item.bullets.filter(Boolean).slice(0, 3).map((bullet) => (
                    <Text key={bullet} style={{ color: "#475569" }}>• {bullet}</Text>
                  ))}
                </View>
              ))}
            </View>
          ) : null}

          {data.education.length ? (
            <View style={{ marginTop: 18 }}>
              <Text style={heading}>Education</Text>
              {data.education.map((item) => (
                <Text key={item.id} style={{ marginBottom: 3 }}>
                  <Text style={{ fontWeight: 700 }}>{item.degree || "Degree"}</Text>
                  {` — ${[item.school, item.endDate].filter(Boolean).join(", ")}`}
                </Text>
              ))}
            </View>
          ) : null}

          {identityDetails.length ? (
            <View style={{ marginTop: 18 }}>
              <Text style={heading}>Personal Details</Text>
              {identityDetails.map(([label, value]) => (
                <View key={label} style={{ flexDirection: "row", justifyContent: "space-between", gap: 16, borderBottom: "1px solid #f1f5f9", paddingVertical: 3 }}>
                  <Text style={{ color: "#64748b" }}>{label}</Text>
                  <Text style={{ fontWeight: 600 }}>{value}</Text>
                </View>
              ))}
            </View>
          ) : null}

          {data.skills.length ? (
            <View style={{ marginTop: 18 }}>
              <Text style={heading}>Skills</Text>
              <Text>{data.skills.slice(0, 12).join("  ·  ")}</Text>
            </View>
          ) : null}

          {data.languages.length ? (
            <View style={{ marginTop: 18 }}>
              <Text style={heading}>Languages</Text>
              <Text>{data.languages.map((language) => [language.name, language.proficiency].filter(Boolean).join(" — ")).join("  ·  ")}</Text>
            </View>
          ) : null}

          <Signature data={data} />
        </View>
      </Page>
    </Document>
  );
}

export function ResumePdfDocument({
  data: sourceData,
  layout = "modern"
}: {
  data: ResumeData;
  layout?: ResumeLayout;
}) {
  const applyingPosition = displayPoliticalPosition(sourceData.politicalProfile);
  const politicalSection = layout !== "political" && layout !== "ncp-political" ? politicalProfileCustomSection(sourceData.politicalProfile as Record<string, unknown> | undefined) : null;
  const data: ResumeData =
    layout !== "political" && layout !== "ncp-political" && (applyingPosition || politicalSection)
      ? { ...sourceData, personalInfo: applyingPosition ? { ...sourceData.personalInfo, headline: sourceData.personalInfo.headline ? `${sourceData.personalInfo.headline} · Applying for: ${applyingPosition}` : `Applying for: ${applyingPosition}` } : sourceData.personalInfo, customSections: politicalSection ? [politicalSection, ...(sourceData.customSections ?? [])] : sourceData.customSections }
      : sourceData;

  if (isDocxOnePageLayout(layout)) {
    return <DocxOnePageResume data={data} layout={layout} />;
  }

  if (layout === "3d-template") {
    return <ThreeDTemplatePdf data={data} />;
  }

  if (layout === "premium-baxter") {
    return <PremiumBaxterPdf data={data} />;
  }

  if (layout === "premium-taylor-mono") {
    return <PremiumTaylorPdf data={data} variant="mono" />;
  }

  if (layout === "premium-taylor-teal") {
    return <PremiumTaylorPdf data={data} variant="teal" />;
  }

  if (layout === "uae-gulf") {
    return <UaeGulfResume data={data} />;
  }

  if (layout === "ncp-political") {
    return <NcpPoliticalResume data={data} />;
  }

  if (layout === "political") {
    return <PoliticalResume data={data} />;
  }

  if (layout === "executive") {
    return <ExecutiveResume data={data} />;
  }

  if (layout === "corporate") {
    return <CorporateResume data={data} />;
  }

  if (layout === "compact") {
    const isMain = (section: Parameters<typeof isResumeSectionInPlacement>[1]) =>
      isResumeSectionInPlacement(layout, section, "main");
    const isSidebar = (section: Parameters<typeof isResumeSectionInPlacement>[1]) =>
      isResumeSectionInPlacement(layout, section, "sidebar");

    return (
      <Document title={`${data.personalInfo.fullName || "Resume"} Resume`}>
        <Page size="A4" style={[styles.compactPage, { color: getPdfTextColor(data), fontFamily: getPdfFont(data, layout), fontWeight: getPdfWeight(data) }]}>
          <Header data={data} layout={layout} />
          <View style={styles.sidebarRow}>
            <View style={styles.mainColumn}>
              <Section title="Summary" data={data}>
                <Text style={{ color: getPdfTextColor(data) }}>{data.summary}</Text>
              </Section>
              <Experience data={data} />
              {isMain("education") ? <Education data={data} /> : null}
              {isMain("projects") ? <Projects data={data} /> : null}
              {isMain("certifications") ? <Certifications data={data} /> : null}
              {isMain("customSections") ? <CustomSections data={data} /> : null}
            </View>
            <View style={styles.sideColumn}>
              {isSidebar("skills") ? <Skills data={data} /> : null}
              {isSidebar("hobbies") ? <Hobbies data={data} /> : null}
              {isSidebar("education") ? <Education data={data} /> : null}
              {isSidebar("certifications") ? <Certifications data={data} /> : null}
              {isSidebar("languages") ? <Languages data={data} /> : null}
              {isSidebar("personalDetails") ? <PersonalDetails data={data} /> : null}
              {isSidebar("signature") ? <Signature data={data} /> : null}
            </View>
          </View>
        </Page>
      </Document>
    );
  }

  return (
    <Document title={`${data.personalInfo.fullName || "Resume"} Resume`}>
      <Page size="A4" style={[layout === "classic" ? styles.classicPage : styles.page, { color: getPdfTextColor(data), fontFamily: getPdfFont(data, layout), fontWeight: getPdfWeight(data) }]}>
        <Header data={data} layout={layout} />

        <Section title={layout === "classic" ? "Professional Profile" : "Summary"} data={data}>
          <Text style={{ color: getPdfTextColor(data) }}>{data.summary}</Text>
        </Section>

        <Experience data={data} />
        <Education data={data} />
        <Skills data={data} />
        <Hobbies data={data} />
        <Certifications data={data} />
        <Languages data={data} />
        <PersonalDetails data={data} />
        <Projects data={data} />
        <CustomSections data={data} />
        <Signature data={data} />
      </Page>
    </Document>
  );
}

export async function renderResumePdf(data: ResumeData, layout: ResumeLayout = "modern") {
  ensureReactPdfDevCompatibility();

  return renderToStream(<ResumePdfDocument data={data} layout={layout} />);
}
