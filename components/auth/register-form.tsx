"use client";

import { FormEvent, useState, useTransition } from "react";
import { signIn } from "next-auth/react";
import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GoogleSmartLogin } from "@/components/auth/google-smart-login";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MathCaptcha, type MathCaptchaValue } from "@/components/auth/math-captcha";

function getErrorMessage(error: unknown) {
  if (typeof error === "string") return error;

  if (typeof error === "object" && error !== null) {
    const fieldErrors = "fieldErrors" in error ? error.fieldErrors : undefined;
    if (typeof fieldErrors === "object" && fieldErrors !== null) {
      for (const value of Object.values(fieldErrors)) {
        if (Array.isArray(value) && typeof value[0] === "string") {
          return value[0];
        }
      }
    }
  }

  return "Registration failed.";
}

export function RegisterForm({ googleClientId }: { googleClientId?: string }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [showEmailForm, setShowEmailForm] = useState(!googleClientId);
  const [isPending, startTransition] = useTransition();
  const [captcha, setCaptcha] = useState<MathCaptchaValue>({ token: "", answer: "" });
  const [captchaKey, setCaptchaKey] = useState(0);

  function register(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    startTransition(async () => {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, captchaToken: captcha.token, captchaAnswer: captcha.answer })
      });
      const body = await response.json();
      if (!response.ok) {
        if (response.status === 409 && body.userExists && !body.pendingVerification) {
          const result = await signIn("credentials", {
            email,
            password,
            captchaToken: captcha.token,
            captchaAnswer: captcha.answer,
            redirect: false,
            callbackUrl: "/dashboard"
          }).catch(() => null);

          if (result && !result.error) {
            window.location.href = "/dashboard";
            return;
          }
        }

        setError(getErrorMessage(body.error ?? body));
        setCaptchaKey((key) => key + 1);
        return;
      }

      if (body.requiresVerification) {
        setNotice("Check your email to activate this account before logging in.");
        setPassword("");
        return;
      }

      const result = await signIn("credentials", {
        email,
        password,
        captchaToken: captcha.token,
        captchaAnswer: captcha.answer,
        redirect: false,
        callbackUrl: "/dashboard"
      }).catch(() => null);

      if (!result || result.error) {
        setError("Account created, but automatic login failed. Please login with your new account.");
        return;
      }

      window.location.href = "/dashboard";
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create Account</CardTitle>
      </CardHeader>
      <CardContent>
        <form className="space-y-4" onSubmit={register}>
          <GoogleSmartLogin clientId={googleClientId} mode="signup" />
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
                <Label htmlFor="register-name">Name</Label>
                <Input id="register-name" value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" minLength={2} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="register-email">Email</Label>
                <Input id="register-email" value={email} onChange={(event) => setEmail(event.target.value)} type="email" autoComplete="email" required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="register-password">Password</Label>
                <Input id="register-password" value={password} onChange={(event) => setPassword(event.target.value)} type="password" autoComplete="new-password" minLength={8} required />
              </div>
              <MathCaptcha key={captchaKey} id="register-captcha" onChange={setCaptcha} />
            </>
          )}
          {notice ? <p className="rounded-md bg-secondary p-3 text-sm text-secondary-foreground">{notice}</p> : null}
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          {showEmailForm ? (
            <Button className="w-full" type="submit" disabled={isPending}>
              {isPending ? "Continuing..." : "Continue with email"}
            </Button>
          ) : null}
        </form>
      </CardContent>
    </Card>
  );
}
