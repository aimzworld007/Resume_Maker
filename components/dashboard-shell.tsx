import Link from "next/link";
import {
  BarChart3,
  CreditCard,
  FileText,
  KeyRound,
  LayoutTemplate,
  Receipt,
  Settings,
  ShieldCheck,
  Sparkles,
  UserRound,
  Users
} from "lucide-react";
import { auth } from "@/lib/auth";
import { donateUrl } from "@/lib/donate";
import { LogoutButton } from "@/components/auth/logout-button";

const userNav = [
  { href: "/dashboard", label: "Resumes", icon: FileText },
  { href: "/profile", label: "CV Profile", icon: UserRound },
  { href: "/settings/account", label: "Account Settings", icon: Settings },
  { href: "/settings/ai", label: "AI API Key", icon: KeyRound },
  { href: "/templates", label: "Templates", icon: LayoutTemplate },
  { href: donateUrl, label: "Donate", icon: Sparkles, external: true }
];

const adminNav = [
  { href: "/admin", label: "Control Center", icon: ShieldCheck },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/templates", label: "Manage Templates", icon: LayoutTemplate },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/admin/payments", label: "Payments", icon: Receipt },
  { href: "/admin/subscriptions", label: "Subscriptions", icon: CreditCard },
  { href: "/admin/settings", label: "System Settings", icon: Settings }
];

export async function DashboardShell({ children }: { children: React.ReactNode }) {
  const session = await auth();
  const nav = session?.user?.role === "ADMIN" ? adminNav : userNav;

  return (
    <div className="min-h-screen bg-secondary/35">
      <div className="grid lg:grid-cols-[240px_1fr]">
        <aside className="border-r bg-background lg:min-h-screen">
          <div className="border-b p-5">
            <p className="font-semibold">AI Resume Builder</p>
            <p className="mt-1 truncate text-xs text-muted-foreground">{session?.user?.email ?? "Dashboard"}</p>
          </div>
          <nav className="grid gap-1 p-3">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                target={"external" in item && item.external ? "_blank" : undefined}
                rel={"external" in item && item.external ? "noreferrer" : undefined}
                className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-secondary hover:text-foreground"
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="border-t p-3">
            <LogoutButton />
          </div>
        </aside>
        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
