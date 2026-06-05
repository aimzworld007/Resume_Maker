"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import Script from "next/script";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";

type GoogleCredentialResponse = {
  credential?: string;
};

type GoogleButtonText = "signin_with" | "signup_with" | "continue_with";

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize(options: {
            client_id: string;
            callback: (response: GoogleCredentialResponse) => void;
            auto_select?: boolean;
            cancel_on_tap_outside?: boolean;
            context?: "signin" | "signup" | "use";
            use_fedcm_for_prompt?: boolean;
            use_fedcm_for_button?: boolean;
            button_auto_select?: boolean;
          }): void;
          renderButton(
            parent: HTMLElement,
            options: {
              type?: "standard" | "icon";
              theme?: "outline" | "filled_blue" | "filled_black";
              size?: "large" | "medium" | "small";
              text?: GoogleButtonText;
              shape?: "rectangular" | "pill" | "circle" | "square";
              logo_alignment?: "left" | "center";
              width?: number;
            }
          ): void;
          prompt(): void;
          cancel(): void;
        };
      };
    };
  }
}

function getInternalRedirect(url: string | null | undefined, fallback: string) {
  if (!url) return fallback;

  try {
    const parsed = new URL(url, window.location.origin);
    if (parsed.origin === window.location.origin) {
      return `${parsed.pathname}${parsed.search}`;
    }
  } catch {
    return fallback;
  }

  return fallback;
}

export function GoogleSmartLogin({
  clientId,
  callbackUrl = "/dashboard",
  mode = "signin",
  enableOneTap = false
}: {
  clientId?: string;
  callbackUrl?: string;
  mode?: "signin" | "signup";
  enableOneTap?: boolean;
}) {
  const router = useRouter();
  const buttonRef = useRef<HTMLDivElement>(null);
  const renderedRef = useRef(false);
  const [scriptReady, setScriptReady] = useState(false);
  const [scriptFailed, setScriptFailed] = useState(false);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  const handleCredential = useCallback(
    (response: GoogleCredentialResponse) => {
      if (!response.credential) {
        setError("Google did not return a login credential.");
        return;
      }

      setError("");
      startTransition(async () => {
        const result = await signIn("credentials", {
          googleCredential: response.credential,
          redirect: false,
          callbackUrl
        }).catch(() => null);

        if (!result || result.error) {
          setError("Google login failed. Please try again.");
          return;
        }

        router.replace(getInternalRedirect(result.url, callbackUrl));
        router.refresh();
      });
    },
    [callbackUrl, router]
  );

  useEffect(() => {
    if (!clientId || !scriptReady || !window.google || !buttonRef.current || renderedRef.current) return;

    renderedRef.current = true;
    const buttonWidth = Math.max(240, Math.min(buttonRef.current.offsetWidth || 360, 400));

    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: handleCredential,
      auto_select: true,
      cancel_on_tap_outside: true,
      context: mode,
      use_fedcm_for_prompt: true,
      use_fedcm_for_button: true,
      button_auto_select: true
    });

    buttonRef.current.innerHTML = "";
    window.google.accounts.id.renderButton(buttonRef.current, {
      type: "standard",
      theme: "outline",
      size: "large",
      text: mode === "signup" ? "signup_with" : "signin_with",
      shape: "rectangular",
      logo_alignment: "left",
      width: buttonWidth
    });

    if (enableOneTap) {
      window.google.accounts.id.prompt();
    }

    return () => {
      window.google?.accounts.id.cancel();
    };
  }, [clientId, enableOneTap, handleCredential, mode, scriptReady]);

  if (!clientId) return null;

  return (
    <div className="space-y-2">
      <Script
        src="https://accounts.google.com/gsi/client"
        strategy="afterInteractive"
        async
        defer
        onLoad={() => setScriptReady(true)}
        onError={() => setScriptFailed(true)}
      />
      <div className="flex min-h-10 justify-center" ref={buttonRef} />
      {scriptFailed ? (
        <Button
          variant="outline"
          className="w-full"
          type="button"
          onClick={() => signIn("google", { callbackUrl }).catch(() => setError("Google login is not configured yet."))}
        >
          Continue with Google
        </Button>
      ) : null}
      {isPending ? <p className="text-center text-sm text-muted-foreground">Signing in with Google...</p> : null}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </div>
  );
}
