import type { Metadata } from "next";
import { LegalPolicyPage } from "@/components/legal-policy-page";

export const metadata: Metadata = {
  title: "Terms and Conditions",
  description: "Terms and Conditions for using BuildCV.online resume builder, CV tools, AI features, payments, and public CV sharing.",
  alternates: {
    canonical: "/tos"
  },
  openGraph: {
    title: "Terms and Conditions",
    description: "Rules and responsibilities for using BuildCV.online.",
    url: "/tos"
  }
};

const termsSections = [
  {
    title: "Agreement",
    body: [
      "These Terms and Conditions govern your access to and use of BuildCV.online, including the resume builder, CV analysis tools, AI-assisted writing features, account dashboard, PDF export, public CV sharing, subscriptions, payments, and related services.",
      "By using BuildCV.online, you agree to these terms. If you do not agree, do not use the service."
    ]
  },
  {
    title: "Eligibility and Accounts",
    items: [
      "You must provide accurate account information and keep it current.",
      "You are responsible for protecting your login credentials and for activity under your account.",
      "You must not create accounts or use the service for unlawful, abusive, deceptive, automated, or unauthorized purposes.",
      "We may suspend, restrict, or terminate accounts that violate these terms or create risk for the service or other users."
    ]
  },
  {
    title: "Your Content",
    body: [
      "You keep ownership of resumes, CVs, profile details, uploaded files, photos, prompts, cover letters, and other content you submit to BuildCV.online.",
      "You grant BuildCV.online a limited permission to host, process, display, generate, export, analyze, publish, and otherwise use your content only as needed to provide and improve the service, operate security controls, and comply with legal obligations."
    ]
  },
  {
    title: "Public CV Pages",
    items: [
      "If you publish a CV, anyone with the public link or username path may view the selected resume snapshot and download a public PDF if that feature is available.",
      "You are responsible for deciding which personal details, references, photos, and contact information to make public.",
      "Unpublishing or rotating a link may stop future access through BuildCV.online, but third parties may have already copied or indexed previously public content."
    ]
  },
  {
    title: "AI-Assisted Features",
    body: [
      "AI features can help draft, rewrite, analyze, import, or match resume content. AI-generated output can be wrong, incomplete, biased, or unsuitable for a specific job application.",
      "You are responsible for reviewing, editing, and verifying all AI output before using it. BuildCV.online does not guarantee interviews, job offers, ATS acceptance, legal compliance, or professional outcomes."
    ]
  },
  {
    title: "Acceptable Use",
    items: [
      "Do not upload or generate illegal, harmful, hateful, discriminatory, fraudulent, infringing, or malicious content.",
      "Do not attempt to access another user's account, resumes, private files, or non-public data.",
      "Do not scrape, overload, reverse engineer, bypass rate limits, probe security controls, or interfere with the service.",
      "Do not use BuildCV.online to misrepresent your identity, credentials, employment history, qualifications, or legal right to work.",
      "Do not submit sensitive personal information unless it is necessary for your own resume or CV and you understand the risk of including it."
    ]
  },
  {
    title: "Payments and Subscriptions",
    body: [
      "Paid features, subscriptions, donations, or checkout flows may be processed by Stripe or another payment provider. Prices, features, and billing terms may change over time and will be shown in the product or checkout flow when applicable.",
      "Unless required by law or stated otherwise at checkout, payments may be non-refundable after access is provided. Contact support@buildcv.online for billing questions."
    ]
  },
  {
    title: "Service Availability",
    body: [
      "We aim to keep BuildCV.online reliable, but we do not guarantee uninterrupted availability, error-free operation, permanent storage, or compatibility with every browser, device, employer system, ATS, or third-party service.",
      "We may modify, limit, suspend, or discontinue features at any time, including free or paid features, templates, AI providers, export options, public sharing, and storage integrations."
    ]
  },
  {
    title: "Intellectual Property",
    body: [
      "BuildCV.online, its software, design, templates, branding, logos, and service content are owned by BuildCV.online or its licensors and are protected by intellectual property laws. You may not copy, resell, or redistribute the service except as allowed by these terms.",
      "You may use resumes and documents you create with the service for your personal or professional job-search purposes."
    ]
  },
  {
    title: "Third-Party Services",
    body: [
      "The service may rely on or link to third-party services such as authentication providers, analytics, email, hosting, storage, AI providers, and payment processors. Their own terms and privacy policies may apply to your use of those services."
    ]
  },
  {
    title: "Disclaimers",
    body: [
      "BuildCV.online is provided on an as-is and as-available basis. To the maximum extent permitted by law, we disclaim warranties of merchantability, fitness for a particular purpose, non-infringement, accuracy, availability, and reliability.",
      "Career, resume, ATS, and AI suggestions are informational only and are not legal, financial, immigration, employment, or professional advice."
    ]
  },
  {
    title: "Limitation of Liability",
    body: [
      "To the maximum extent permitted by law, BuildCV.online will not be liable for indirect, incidental, special, consequential, exemplary, or punitive damages, or for lost profits, lost opportunities, lost data, business interruption, employment decisions, or third-party actions arising from your use of the service."
    ]
  },
  {
    title: "Termination",
    body: [
      "You may stop using the service at any time. We may suspend or terminate access if you violate these terms, create legal or security risk, fail to pay applicable fees, or misuse the service."
    ]
  },
  {
    title: "Changes to These Terms",
    body: [
      "We may update these Terms and Conditions from time to time. When changes are made, the Last updated date on this page will change. Continued use of the service after changes means you accept the updated terms."
    ]
  }
];

export default function TermsPage() {
  return (
    <LegalPolicyPage
      title="Terms and Conditions"
      description="The rules, rights, and responsibilities that apply when you use BuildCV.online."
      lastUpdated="June 5, 2026"
      sections={termsSections}
    />
  );
}
