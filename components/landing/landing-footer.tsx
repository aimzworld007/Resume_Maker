import Link from "next/link";
import { FileText } from "lucide-react";
import { donateUrl } from "@/lib/donate";

const footerLinks = [
  { href: "/builder", label: "Resume Builder" },
  { href: "/templates", label: "Templates" },
  { href: "/resume-tools#ats-score", label: "Check ATS Score" },
  { href: "/resume-tools#cover-letter", label: "Make Cover Letter" },
  { href: "/login", label: "Login" },
  { href: donateUrl, label: "Support the Project", external: true }
];

export function LandingFooter() {
  return (
    <footer className="border-t bg-secondary/35">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div>
          <Link href="/" className="inline-flex items-center gap-2 font-semibold">
            <FileText className="h-5 w-5 text-primary" />
            AI Resume Builder
          </Link>
          <p className="mt-2 text-sm text-muted-foreground">Build, review, and export professional resumes in one place.</p>
        </div>
        <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
          {footerLinks.map((link) =>
            link.external ? (
              <a key={link.label} href={link.href} target="_blank" rel="noreferrer" className="hover:text-foreground">
                {link.label}
              </a>
            ) : (
              <Link key={link.label} href={link.href} className="hover:text-foreground">
                {link.label}
              </Link>
            )
          )}
        </nav>
      </div>
    </footer>
  );
}
