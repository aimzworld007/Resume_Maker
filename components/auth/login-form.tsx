"use client";

import { FormEvent, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GoogleSmartLogin } from "@/components/auth/google-smart-login";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MathCaptcha, type MathCaptchaValue } from "@/components/auth/math-captcha";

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

export function LoginForm({
  callbackUrl = "/dashboard",
  googleClientId,
  verificationStatus
}: {
  callbackUrl?: string;
  googleClientId?: string;
  verificationStatus?: "success" | "invalid";
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showEmailForm, setShowEmailForm] = useState(!googleClientId);
  const [isPending, startTransition] = useTransition();
  const [captcha, setCaptcha] = useState<MathCaptchaValue>({ token: "", answer: "" });
  const [captchaKey, setCaptchaKey] = useState(0);

  function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    startTransition(async () => {
      const result = await signIn("credentials", {
        email,
        password,
        captchaToken: captcha.token,
        captchaAnswer: captcha.answer,
        redirect: false,
        callbackUrl
      }).catch(() => null);

      if (!result || result.error) {
        setError(
          result?.error === "CredentialsSignin"
            ? "Invalid email/password, or security answer incorrect. Try the new question."
            : `Login failed${result?.error ? `: ${result.error}` : ""}. Check server auth settings.`
        );
        setCaptchaKey((key) => key + 1);
        return;
      }

      router.replace(getInternalRedirect(result?.url, callbackUrl));
      router.refresh();
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Login</CardTitle>
      </CardHeader>
      <CardContent>
        <form className="space-y-4" onSubmit={login}>
          <GoogleSmartLogin clientId={googleClientId} callbackUrl={callbackUrl} enableOneTap />
          {verificationStatus === "success" ? (
            <p className="rounded-md bg-secondary p-3 text-sm text-secondary-foreground">Email verified. You can log in now.</p>
          ) : null}
          {verificationStatus === "invalid" ? (
            <p className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">Verification link is invalid or expired.</p>
          ) : null}
          {googleClientId ? (
            <div className="relative py-1">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-2 text-muted-foreground">or</span>
              </div>
            </div>
          ) : null}
          {!showEmailForm ? (
            <Button className="w-full" variant="outline" type="button" onClick={() => setShowEmailForm(true)}>
              <Mail className="h-4 w-4" aria-hidden="true" />
              Continue with email
            </Button>
          ) : (
            <>
              <div className="grid gap-2">
                <Label htmlFor="login-email">Email</Label>
                <Input id="login-email" value={email} onChange={(event) => setEmail(event.target.value)} type="email" autoComplete="email" required />
              </div>
              <div className="grid gap-2">
                <div className="flex items-center justify-between gap-3">
                  <Label htmlFor="login-password">Password</Label>
                  <Link className="text-sm text-primary" href="/forgot-password">Forgot password?</Link>
                </div>
                <Input id="login-password" value={password} onChange={(event) => setPassword(event.target.value)} type="password" autoComplete="current-password" required />
              </div>
              <MathCaptcha key={captchaKey} id="login-captcha" onChange={setCaptcha} />
            </>
          )}
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          {showEmailForm ? (
            <Button className="w-full" type="submit" disabled={isPending}>
              {isPending ? "Logging in..." : "Continue with email"}
            </Button>
          ) : null}
        </form>
      </CardContent>
    </Card>
  );
}
