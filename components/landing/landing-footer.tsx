import Link from "next/link";
import { Copyright, FileText, Heart } from "lucide-react";
import { donateUrl } from "@/lib/donate";

const footerLinks = [
  { href: "/builder", label: "Builder" },
  { href: "/templates", label: "Templates" },
  { href: "/resume-tools", label: "Tools" },
  { href: "/login", label: "Login" },
  { href: "/pos", label: "Privacy Policy" },
  { href: "/tos", label: "Terms" },
  { href: donateUrl, label: "Support the Project", external: true }
];

export function LandingFooter() {
  return (
    <footer className="border-t bg-secondary/35">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center gap-4 text-center md:flex-row md:text-left md:items-center md:justify-between">
          <div>
            <Link href="/" className="inline-flex items-center gap-2 font-semibold">
              <FileText className="h-5 w-5 text-primary" />
              AI Resume Builder
            </Link>
          </div>
          <nav className="flex flex-wrap justify-center gap-x-5 gap-y-1 md:justify-start text-sm text-muted-foreground">
            {footerLinks.map((link) =>
              link.external ? (
                <a key={link.label} href={link.href} target="_blank" rel="noreferrer" className="py-1.5 hover:text-foreground">
                  {link.label}
                </a>
              ) : (
                <Link key={link.label} href={link.href} className="py-1.5 hover:text-foreground">
                  {link.label}
                </Link>
              )
            )}
          </nav>
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-1.5 border-t pt-5 text-sm text-muted-foreground">
          <Copyright className="h-4 w-4" />
          <span>Build with</span>
          <Heart className="h-4 w-4 fill-red-500 text-red-500" aria-label="love" />
          <span>&amp; Developed by</span>
          <a
            href="https://naxasit.com"
            target="_blank"
            rel="noreferrer"
            className="font-medium text-foreground hover:text-primary"
          >
            Naxas IT
          </a>
        </div>
      </div>
    </footer>
  );
}
