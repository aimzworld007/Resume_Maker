"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Megaphone, X } from "lucide-react";

// Temporary notice popup. To remove later, delete this component,
// its use in app/layout.tsx, and app/notice/page.tsx.
const NOTICE_KEY = "buildcv-notice-ncp-2026-12";
const NOTICE_EXPIRES_AT = Date.parse("2026-12-19T23:59:59+04:00");

export function NoticePopup() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (pathname === "/notice" || Date.now() > NOTICE_EXPIRES_AT) return;
    try {
      if (!window.localStorage.getItem(NOTICE_KEY)) {
        const timer = window.setTimeout(() => setOpen(true), 800);
        return () => window.clearTimeout(timer);
      }
    } catch {
      setOpen(true);
    }
  }, [pathname]);

  function close() {
    setOpen(false);
    try {
      window.localStorage.setItem(NOTICE_KEY, "seen");
    } catch {
      // ignore
    }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center bg-black/50 p-4 sm:items-center" role="dialog" aria-modal="true" aria-label="Notice">
      <div className="w-full max-w-md rounded-2xl bg-background p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-primary">
            <Megaphone className="h-4 w-4" />
            Notice
          </p>
          <button type="button" onClick={close} aria-label="Close notice" className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary">
            <X className="h-4 w-4" />
          </button>
        </div>
        <h2 className="mt-3 text-2xl font-bold">For NCPians</h2>
        <p className="mt-2 leading-7 text-muted-foreground">
          Kindly use buildcv.online to prepare your resume to submit for position.
        </p>
        <Link
          href="/notice"
          onClick={close}
          className="mt-5 flex h-12 w-full items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground"
        >
          Read Notice
        </Link>
        <button type="button" onClick={close} className="mt-2 h-11 w-full rounded-full text-sm font-medium text-muted-foreground">
          Later
        </button>
      </div>
    </div>
  );
}
