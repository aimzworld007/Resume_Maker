"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { importLocalDrafts } from "@/lib/resume-drafts";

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

export function LoginForm({ callbackUrl = "/dashboard" }: { callbackUrl?: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function login() {
    setError("");
    startTransition(async () => {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
        callbackUrl
      }).catch(() => null);

      if (!result || result.error) {
        setError(
          result?.error === "CredentialsSignin"
            ? "Invalid email or password."
            : `Login failed${result?.error ? `: ${result.error}` : ""}. Check server auth settings.`
        );
        return;
      }

      await importLocalDrafts().catch(() => null);
      router.replace(getInternalRedirect(result?.url, callbackUrl));
      router.refresh();
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Login</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button variant="outline" className="w-full" onClick={() => signIn("google", { callbackUrl }).catch(() => setError("Google login is not configured yet."))}>
          Continue with Google
        </Button>
        <div className="grid gap-2">
          <Label>Email</Label>
          <Input value={email} onChange={(event) => setEmail(event.target.value)} type="email" />
        </div>
        <div className="grid gap-2">
          <Label>Password</Label>
          <Input value={password} onChange={(event) => setPassword(event.target.value)} type="password" />
        </div>
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
        <Button className="w-full" onClick={login} disabled={isPending}>
          Login
        </Button>
      </CardContent>
    </Card>
  );
}
