import { Document, Page, StyleSheet, Text, View, renderToStream } from "@react-pdf/renderer";
import { ResumeData, ResumeLayout } from "@/types/resume";

const styles = StyleSheet.create({
  page: {
    padding: 36,
    fontSize: 10,
    fontFamily: "Helvetica",
    color: "#111827"
  },
  name: {
    fontSize: 24,
    fontWeight: 700,
    marginBottom: 4
  },
  headline: {
    fontSize: 11,
    color: "#0f766e",
    marginBottom: 8
  },
  contact: {
    color: "#4b5563",
    marginBottom: 18
  },
  section: {
    marginTop: 12
  },
  heading: {
    fontSize: 12,
    fontWeight: 700,
    borderBottom: "1px solid #d1d5db",
    paddingBottom: 3,
    marginBottom: 6,
    textTransform: "uppercase"
  },
  rowTitle: {
    fontSize: 11,
    fontWeight: 700
  },
  muted: {
    color: "#6b7280"
  },
  bullet: {
    marginLeft: 8,
    marginTop: 2
  },
  skills: {
    lineHeight: 1.5
  },
  classicPage: {
    padding: 42,
    fontSize: 10,
    fontFamily: "Times-Roman",
    color: "#111827"
  },
  classicHeader: {
    textAlign: "center",
    borderBottom: "2px solid #111827",
    paddingBottom: 10,
    marginBottom: 12
  },
  compactPage: {
    padding: 28,
    fontSize: 9,
    fontFamily: "Helvetica",
    color: "#111827"
  },
  compactHeader: {
    borderBottom: "1px solid #d1d5db",
    paddingBottom: 8,
    marginBottom: 8
  },
  sidebarRow: {
    flexDirection: "row",
    gap: 14
  },
  mainColumn: {
    width: "68%"
  },
  sideColumn: {
    width: "32%",
    borderLeft: "1px solid #e5e7eb",
    paddingLeft: 10
  }
});

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.heading}>{title}</Text>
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
        <Text style={styles.name}>{data.personalInfo.fullName || "Candidate Name"}</Text>
        {data.personalInfo.headline ? <Text>{data.personalInfo.headline}</Text> : null}
        <Text style={styles.contact}>{contact}</Text>
      </View>
    );
  }

  return (
    <View style={layout === "compact" ? styles.compactHeader : undefined}>
      <Text style={styles.name}>{data.personalInfo.fullName || "Candidate Name"}</Text>
      {data.personalInfo.headline ? (
        <Text style={styles.headline}>{data.personalInfo.headline}</Text>
      ) : null}
      <Text style={styles.contact}>{contact}</Text>
    </View>
  );
}

function Experience({ data }: { data: ResumeData }) {
  if (!data.experience.length) return null;

  return (
    <Section title="Experience">
      {data.experience.map((item) => (
        <View key={item.id} style={{ marginBottom: 8 }}>
          <Text style={styles.rowTitle}>
            {item.role} | {item.company}
          </Text>
          <Text style={styles.muted}>
            {[item.location, item.startDate, item.current ? "Present" : item.endDate]
              .filter(Boolean)
              .join(" | ")}
          </Text>
          {item.bullets.filter(Boolean).map((bullet) => (
            <Text key={bullet} style={styles.bullet}>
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
    <Section title="Education">
      {data.education.map((item) => (
        <View key={item.id} style={{ marginBottom: 5 }}>
          <Text style={styles.rowTitle}>{item.degree}</Text>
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
    <Section title="Skills">
      <Text style={styles.skills}>{data.skills.join(" | ")}</Text>
    </Section>
  );
}

function Projects({ data }: { data: ResumeData }) {
  if (!data.projects.length) return null;

  return (
    <Section title="Projects">
      {data.projects.map((project) => (
        <View key={project.id} style={{ marginBottom: 6 }}>
          <Text style={styles.rowTitle}>{project.name}</Text>
          <Text>{project.description}</Text>
          {project.highlights.map((highlight) => (
            <Text key={highlight} style={styles.bullet}>
              - {highlight}
            </Text>
          ))}
        </View>
      ))}
    </Section>
  );
}

export function ResumePdfDocument({
  data,
  layout = "modern"
}: {
  data: ResumeData;
  layout?: ResumeLayout;
}) {
  if (layout === "compact") {
    return (
      <Document title={`${data.personalInfo.fullName || "Resume"} Resume`}>
        <Page size="A4" style={styles.compactPage}>
          <Header data={data} layout={layout} />
          <View style={styles.sidebarRow}>
            <View style={styles.mainColumn}>
              <Section title="Summary">
                <Text>{data.summary}</Text>
              </Section>
              <Experience data={data} />
              <Projects data={data} />
            </View>
            <View style={styles.sideColumn}>
              <Skills data={data} />
              <Education data={data} />
            </View>
          </View>
        </Page>
      </Document>
    );
  }

  return (
    <Document title={`${data.personalInfo.fullName || "Resume"} Resume`}>
      <Page size="A4" style={layout === "classic" ? styles.classicPage : styles.page}>
        <Header data={data} layout={layout} />

        <Section title={layout === "classic" ? "Professional Profile" : "Summary"}>
          <Text>{data.summary}</Text>
        </Section>

        <Experience data={data} />
        <Education data={data} />
        <Skills data={data} />
        <Projects data={data} />
      </Page>
    </Document>
  );
}

export async function renderResumePdf(data: ResumeData, layout: ResumeLayout = "modern") {
  return renderToStream(<ResumePdfDocument data={data} layout={layout} />);
}
