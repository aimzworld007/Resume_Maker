"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Download, X } from "lucide-react";
import { Button } from "@/components/ui/button";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const DISMISS_KEY = "buildcv-install-dismissed";

export function PwaInstall() {
  const pathname = usePathname();
  const [promptEvent, setPromptEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }

    if (window.matchMedia("(display-mode: standalone)").matches) return;
    if (localStorage.getItem(DISMISS_KEY)) return;

    const onPrompt = (event: Event) => {
      event.preventDefault();
      setPromptEvent(event as BeforeInstallPromptEvent);
      setShow(true);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  if (!show || !promptEvent || pathname.startsWith("/builder")) return null;

  async function install() {
    await promptEvent?.prompt();
    const choice = await promptEvent?.userChoice;
    if (choice?.outcome !== "accepted") localStorage.setItem(DISMISS_KEY, "1");
    setShow(false);
  }

  function dismiss() {
    localStorage.setItem(DISMISS_KEY, "1");
    setShow(false);
  }

  return (
    <div className="fixed inset-x-3 bottom-[calc(72px+env(safe-area-inset-bottom))] z-40 flex items-center gap-3 rounded-2xl border bg-background/95 p-3 shadow-xl backdrop-blur md:inset-x-auto md:right-4 md:bottom-4 md:max-w-sm">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/android-chrome-192x192.png" alt="" className="h-11 w-11 rounded-xl border" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">Install BuildCV app</p>
        <p className="text-xs text-muted-foreground">Faster, works offline.</p>
      </div>
      <Button type="button" size="sm" className="rounded-full" onClick={install}>
        <Download className="h-4 w-4" /> Install
      </Button>
      <button type="button" onClick={dismiss} aria-label="Dismiss install prompt" className="rounded-full p-2 text-muted-foreground">
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
