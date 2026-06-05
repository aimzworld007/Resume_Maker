import type { Metadata } from "next";
import { LegalPolicyPage } from "@/components/legal-policy-page";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Privacy Policy for BuildCV.online, including how resume, account, payment, analytics, and AI feature data is handled.",
  alternates: {
    canonical: "/pos"
  },
  openGraph: {
    title: "Privacy Policy",
    description: "How BuildCV.online collects, uses, protects, and shares information.",
    url: "/pos"
  }
};

const privacySections = [
  {
    title: "Overview",
    body: [
      "This Privacy Policy explains how BuildCV.online collects, uses, stores, and shares information when you use our resume builder, CV tools, account features, public CV links, payment features, and related services.",
      "By using BuildCV.online, you agree to the practices described here. If you do not agree, please do not use the service."
    ]
  },
  {
    title: "Information We Collect",
    items: [
      "Account information, such as your name, email address, username, password credentials, Google sign-in details, verification status, and account settings.",
      "Resume and CV content, including personal details, work history, education, skills, projects, references, profile photos, uploaded documents, generated cover letters, and public CV sharing preferences.",
      "Payment and subscription information processed through Stripe, such as plan status, payment events, and billing-related records. We do not store full card numbers.",
      "Usage and analytics information, including pages visited, feature usage, device/browser details, IP-derived technical data, and Google Analytics events.",
      "Messages and prompts you submit to AI-assisted features, such as resume rewriting, ATS analysis, CV import, cover letter generation, and job-match analysis.",
      "Communications information when you contact us or request account, password, or email verification support."
    ]
  },
  {
    title: "How We Use Information",
    items: [
      "To create, save, preview, export, publish, and manage resumes, CVs, PDFs, cover letters, and account profiles.",
      "To authenticate users, prevent unauthorized access, protect accounts, and enforce rate limits and abuse controls.",
      "To provide AI-assisted writing, analysis, import, and matching features through configured AI providers.",
      "To process payments, manage subscription status, record donations or checkout events, and respond to billing requests.",
      "To send service emails such as welcome messages, password reset codes, and email change verification links.",
      "To improve the product, troubleshoot issues, understand usage, monitor performance, and maintain security."
    ]
  },
  {
    title: "AI Features",
    body: [
      "When you use AI features, the text or resume data needed to complete your request may be sent to an AI provider configured for the service or to a provider key you add in your own settings. Do not submit information that you do not want processed by an AI service.",
      "AI output may be inaccurate or incomplete. You are responsible for reviewing generated content before using it in job applications or public CV pages."
    ]
  },
  {
    title: "Public CV Sharing",
    body: [
      "If you publish a CV, the selected resume snapshot can be viewed by anyone with the public link or username path. Public pages may expose the resume fields you choose to include, and public PDF downloads may be available.",
      "You can unpublish or rotate a public link from your account controls. Search engines or third parties may retain copies of public information they accessed before you changed sharing settings."
    ]
  },
  {
    title: "Cookies and Analytics",
    body: [
      "BuildCV.online uses cookies and similar technologies for authentication, session management, security, preferences, and analytics. Google Analytics helps us understand traffic and product usage.",
      "Your browser may let you block or delete cookies, but some account and builder features may not work correctly without required cookies."
    ]
  },
  {
    title: "How We Share Information",
    items: [
      "With service providers that help operate the app, including hosting, database, email, storage, analytics, AI, authentication, and payment providers.",
      "With the public when you intentionally publish a CV or share a public link.",
      "When required by law, legal process, security obligations, or to protect the rights, safety, and integrity of BuildCV.online, users, or others.",
      "In connection with a business transfer, such as a merger, acquisition, financing, or sale of assets, subject to appropriate privacy protections."
    ]
  },
  {
    title: "Data Storage and Security",
    body: [
      "We use reasonable technical and organizational safeguards to protect personal information. Profile photos and related assets may be stored in private object storage, and account access is protected through authentication controls.",
      "No online service can guarantee perfect security. Keep your login details private, use a strong password, and contact us if you suspect unauthorized access."
    ]
  },
  {
    title: "Data Retention",
    body: [
      "We keep personal information for as long as needed to provide the service, comply with legal obligations, resolve disputes, prevent abuse, and maintain business records. You may delete account or resume content through available account tools or by contacting us."
    ]
  },
  {
    title: "Your Choices",
    items: [
      "You can update account details, resumes, profile data, and public sharing settings from your account.",
      "You can unpublish public CV pages or rotate public links.",
      "You can request help accessing, correcting, or deleting personal information by contacting support@buildcv.online.",
      "You can opt out of some analytics through browser settings or third-party analytics opt-out tools."
    ]
  },
  {
    title: "Children",
    body: [
      "BuildCV.online is not intended for children under 13, and we do not knowingly collect personal information from children under 13. If you believe a child provided personal information, contact us so we can review and delete it where appropriate."
    ]
  },
  {
    title: "Changes to This Policy",
    body: [
      "We may update this Privacy Policy from time to time. When we make changes, we will update the Last updated date on this page. Continued use of the service after changes means you accept the updated policy."
    ]
  }
];

export default function PrivacyPolicyPage() {
  return (
    <LegalPolicyPage
      title="Privacy Policy"
      description="How BuildCV.online handles the information used to build, improve, publish, and manage resumes and CV tools."
      lastUpdated="June 5, 2026"
      sections={privacySections}
    />
  );
}
