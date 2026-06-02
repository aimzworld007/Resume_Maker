import { Document, Page, StyleSheet, Text, View, renderToStream } from "@react-pdf/renderer";
import { ResumeData } from "@/types/resume";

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

export function ResumePdfDocument({ data }: { data: ResumeData }) {
  return (
    <Document title={`${data.personalInfo.fullName || "Resume"} Resume`}>
      <Page size="A4" style={styles.page}>
        <Text style={styles.name}>{data.personalInfo.fullName || "Candidate Name"}</Text>
        {data.personalInfo.headline ? (
          <Text style={styles.headline}>{data.personalInfo.headline}</Text>
        ) : null}
        <Text style={styles.contact}>
          {[data.personalInfo.email, data.personalInfo.phone, data.personalInfo.location]
            .filter(Boolean)
            .join(" | ")}
        </Text>

        <Section title="Summary">
          <Text>{data.summary}</Text>
        </Section>

        {data.experience.length ? (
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
                {item.bullets.map((bullet) => (
                  <Text key={bullet} style={styles.bullet}>
                    - {bullet}
                  </Text>
                ))}
              </View>
            ))}
          </Section>
        ) : null}

        {data.education.length ? (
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
        ) : null}

        {data.skills.length ? (
          <Section title="Skills">
            <Text style={styles.skills}>{data.skills.join(" | ")}</Text>
          </Section>
        ) : null}

        {data.projects.length ? (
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
        ) : null}
      </Page>
    </Document>
  );
}

export async function renderResumePdf(data: ResumeData) {
  return renderToStream(<ResumePdfDocument data={data} />);
}
