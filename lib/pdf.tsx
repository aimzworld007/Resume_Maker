import { Document, Image, Page, StyleSheet, Text, View, renderToStream } from "@react-pdf/renderer";
import { ResumeData, ResumeLayout } from "@/types/resume";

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
  const contact = [data.personalInfo.email, data.personalInfo.phone, data.personalInfo.location]
    .filter(Boolean)
    .join(layout === "compact" ? " / " : " | ");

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
        <Image src={signatureImage} style={{ width: 110, height: 34, objectFit: "contain" }} />
      ) : (
        <Text style={{ fontFamily: "Times-Roman", fontSize: 18 }}>{signatureText}</Text>
      )}
    </Section>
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
          <Text style={[styles.rowTitle, { color: getPdfTextColor(data), fontWeight: 700 }]}>{item.degree}</Text>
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
      <Text style={[styles.skills, { color: getPdfTextColor(data) }]}>
        {data.languages.map((item) => `${item.name} (${item.proficiency})`).join(" | ")}
      </Text>
    </Section>
  );
}

function PersonalDetails({ data }: { data: ResumeData }) {
  const details = [
    data.personalDetails?.nationality && `Nationality: ${data.personalDetails.nationality}`,
    data.personalDetails?.visaStatus && `Visa: ${data.personalDetails.visaStatus}`,
    data.personalDetails?.drivingLicense && `License: ${data.personalDetails.drivingLicense}`,
    data.personalDetails?.passportNo && `Passport: ${data.personalDetails.passportNo}`,
    data.personalDetails?.dateOfBirth && `DOB: ${data.personalDetails.dateOfBirth}`
  ].filter(Boolean);

  if (!details.length) return null;

  return (
    <Section title="Details" data={data}>
      <Text style={[styles.skills, { color: getPdfTextColor(data) }]}>{details.join(" | ")}</Text>
    </Section>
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
  return (
    <Document title={`${data.personalInfo.fullName || "Resume"} Resume`}>
      <Page size="A4" style={[styles.corporatePage, { color: getPdfTextColor(data), fontFamily: getPdfFont(data, "corporate"), fontWeight: getPdfWeight(data) }]}>
        <View style={[styles.corporateSidebar, { backgroundColor: getPdfAccent(data) }]}>
          {data.personalInfo.photo ? <Image src={data.personalInfo.photo} style={styles.corporatePhoto} /> : null}
          <Text style={styles.corporateEyebrow}>Corporate Resume</Text>
          <Text style={styles.corporateName}>{data.personalInfo.fullName || "Candidate Name"}</Text>
          <Text style={styles.corporateHeadline}>{data.personalInfo.headline || "Target Role"}</Text>

          <CorporateSideSection title="Contact">
            {[data.personalInfo.phone, data.personalInfo.email, data.personalInfo.location, data.personalInfo.linkedin]
              .filter(Boolean)
              .map((item) => (
                <Text key={item} style={styles.corporateSideText}>
                  {item}
                </Text>
              ))}
          </CorporateSideSection>

          <CorporateSideSection title="Skills">
            {(data.skills.length ? data.skills : ["Customer Service", "Communication", "Teamwork"]).map((skill) => (
              <Text key={skill} style={styles.corporateSideText}>
                {skill}
              </Text>
            ))}
          </CorporateSideSection>

          <CorporateSideSection title="Education">
            {data.education.length ? (
              data.education.map((item) => (
                <View key={item.id} style={{ marginBottom: 4 }}>
                  <Text style={{ color: "#ffffff", fontWeight: 700 }}>{item.degree || "Degree"}</Text>
                  <Text style={styles.corporateSideText}>{item.school || "School"}</Text>
                </View>
              ))
            ) : (
              <Text style={styles.corporateSideText}>Education details</Text>
            )}
          </CorporateSideSection>

          <CorporateSideSection title="Languages">
            <Text style={styles.corporateSideText}>
              {data.languages.length
                ? data.languages.map((item) => item.name).join(" | ")
                : "English | Hindi"}
            </Text>
          </CorporateSideSection>

          <CorporateSideSection title="Details">
            {[data.personalDetails?.nationality, data.personalDetails?.visaStatus, data.personalDetails?.drivingLicense]
              .filter(Boolean)
              .map((item) => (
                <Text key={item} style={styles.corporateSideText}>
                  {item}
                </Text>
              ))}
          </CorporateSideSection>
          <Signature data={data} />
        </View>

        <View style={styles.corporateMain}>
          <CorporateMainSection title="Summary" data={data}>
            <Text style={[styles.corporateBody, { color: getPdfTextColor(data) }]}>{data.summary}</Text>
          </CorporateMainSection>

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

          {data.certifications.length ? (
            <CorporateMainSection title="Certifications" data={data}>
              {data.certifications.map((item) => (
                <View key={item.id} style={{ marginBottom: 4 }}>
                  <Text style={[styles.rowTitle, { color: getPdfTextColor(data), fontWeight: 700 }]}>{item.name}</Text>
                  <Text style={[styles.corporateBody, { color: getPdfTextColor(data) }]}>{[item.issuer, item.issuedAt].filter(Boolean).join(" | ")}</Text>
                </View>
              ))}
            </CorporateMainSection>
          ) : null}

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
  return (
    <Document title={`${data.personalInfo.fullName || "Resume"} Resume`}>
      <Page size="A4" style={[styles.executivePage, { color: getPdfTextColor(data), fontFamily: getPdfFont(data, "executive"), fontWeight: getPdfWeight(data) }]}>
        <View style={[styles.executiveHeader, { backgroundColor: getPdfAccent(data) }]}>
          {data.personalInfo.photo ? <Image src={data.personalInfo.photo} style={styles.corporatePhoto} /> : null}
          <View>
            <Text style={[styles.corporateName, { fontSize: 26 }]}>{data.personalInfo.fullName || "Candidate Name"}</Text>
            <Text style={styles.corporateHeadline}>{data.personalInfo.headline || "Target Role"}</Text>
            <Text style={{ color: "#cbd5e1" }}>
              {[data.personalInfo.location, data.personalInfo.email, data.personalInfo.phone, data.personalInfo.website, data.personalInfo.linkedin]
                .filter(Boolean)
                .join(" | ")}
            </Text>
          </View>
        </View>

        <View style={styles.executiveBody}>
          <View style={styles.executiveMain}>
            <Section title="Career Objective" data={data}>
              <Text style={{ color: getPdfTextColor(data) }}>{data.summary}</Text>
            </Section>
            <Experience data={data} />
            <Projects data={data} />
          </View>
          <View style={styles.executiveSide}>
            <Skills data={data} />
            <Education data={data} />
            <Certifications data={data} />
            <Languages data={data} />
            <PersonalDetails data={data} />
            <Signature data={data} />
          </View>
        </View>
      </Page>
    </Document>
  );
}

export function ResumePdfDocument({
  data,
  layout = "modern"
}: {
  data: ResumeData;
  layout?: ResumeLayout;
}) {
  if (layout === "executive") {
    return <ExecutiveResume data={data} />;
  }

  if (layout === "corporate") {
    return <CorporateResume data={data} />;
  }

  if (layout === "compact") {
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
              <Projects data={data} />
            </View>
            <View style={styles.sideColumn}>
              <Skills data={data} />
              <Education data={data} />
              <Certifications data={data} />
              <Languages data={data} />
              <PersonalDetails data={data} />
              <Signature data={data} />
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
        <Certifications data={data} />
        <Languages data={data} />
        <PersonalDetails data={data} />
        <Projects data={data} />
        <Signature data={data} />
      </Page>
    </Document>
  );
}

export async function renderResumePdf(data: ResumeData, layout: ResumeLayout = "modern") {
  return renderToStream(<ResumePdfDocument data={data} layout={layout} />);
}
