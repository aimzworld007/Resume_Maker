import Link from "next/link";
import { Copyright, FileText, Heart } from "lucide-react";
import { donateUrl } from "@/lib/donate";

const footerLinks = [
  { href: "/builder", label: "Resume Builder" },
  { href: "/templates", label: "Templates" },
  { href: "/resume-tools#ats-score", label: "Check ATS Score" },
  { href: "/resume-tools#cover-letter", label: "Make Cover Letter" },
  { href: "/login", label: "Login" },
  { href: "/pos", label: "Privacy Policy" },
  { href: "/tos", label: "Terms" },
  { href: donateUrl, label: "Support the Project", external: true }
];

export function LandingFooter() {
  return (
    <footer className="border-t bg-secondary/35">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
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
        <div className="mt-8 flex flex-wrap items-center justify-center gap-1.5 border-t pt-6 text-sm text-muted-foreground">
          <Copyright className="h-4 w-4" />
          <span>Build with</span>
          <Heart className="h-4 w-4 fill-red-500 text-red-500" aria-label="love" />
          <span>by</span>
          <a
            href="https://www.ainulislam.info"
            target="_blank"
            rel="noreferrer"
            className="font-medium text-foreground hover:text-primary"
          >
            Ainul Islam
          </a>
        </div>
        <p className="mt-3 text-center text-sm text-muted-foreground">
          Developed by{" "}
          <a
            href="https://naxasit.com"
            target="_blank"
            rel="noreferrer"
            className="font-medium text-foreground hover:text-primary"
          >
            Naxas IT (naxasit.com)
          </a>
        </p>
      </div>
    </footer>
  );
}
