"use client";

import Link from "next/link";
import { ChevronDown, LayoutDashboard, LogOut, Settings, UserRound } from "lucide-react";
import { signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";

type AccountMenuProps = {
  name?: string | null;
  email?: string | null;
  image?: string | null;
  isAdmin?: boolean;
};

export function initialsFrom(name?: string | null, email?: string | null) {
  const label = name || email || "User";
  const parts = label.trim().split(/\s+/).filter(Boolean);

  if (parts.length > 1) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }

  return label.slice(0, 2).toUpperCase();
}

export function AccountMenu({ name, email, image, isAdmin = false }: AccountMenuProps) {
  const displayName = name || email || "Account";
  const dashboardHref = isAdmin ? "/admin" : "/dashboard";

  return (
    <details className="group relative">
      <summary className="flex cursor-pointer list-none items-center gap-2 rounded-md border bg-background px-2 py-1.5 text-sm font-medium transition-colors hover:bg-secondary [&::-webkit-details-marker]:hidden">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full border bg-secondary text-xs font-semibold text-secondary-foreground">
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={image} alt="" className="h-full w-full object-cover" />
          ) : (
            initialsFrom(name, email)
          )}
        </span>
        <span className="hidden max-w-[140px] truncate sm:inline">{displayName}</span>
        <ChevronDown className="h-4 w-4 text-muted-foreground transition-transform group-open:rotate-180" />
      </summary>

      <div className="absolute right-0 mt-2 w-64 overflow-hidden rounded-md border bg-background shadow-lg">
        <div className="border-b px-4 py-3">
          <p className="truncate text-sm font-semibold">{displayName}</p>
          {email ? <p className="mt-1 truncate text-xs text-muted-foreground">{email}</p> : null}
        </div>
        <nav className="grid p-2 text-sm">
          <Link href={dashboardHref} className="flex items-center gap-3 rounded-md px-3 py-2 hover:bg-secondary">
            <LayoutDashboard className="h-4 w-4" />
            Dashboard
          </Link>
          <Link href="/profile" className="flex items-center gap-3 rounded-md px-3 py-2 hover:bg-secondary">
            <UserRound className="h-4 w-4" />
            CV Profile
          </Link>
          <Link href="/settings/account" className="flex items-center gap-3 rounded-md px-3 py-2 hover:bg-secondary">
            <Settings className="h-4 w-4" />
            Account Settings
          </Link>
        </nav>
        <div className="border-t p-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="w-full justify-start"
            onClick={() => signOut({ callbackUrl: "/" })}
          >
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </div>
      </div>
    </details>
  );
}
