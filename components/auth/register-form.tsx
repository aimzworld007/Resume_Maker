"use client";

import { useState, useTransition } from "react";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { importLocalDrafts } from "@/lib/resume-drafts";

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

export function RegisterForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function register() {
    setError("");
    startTransition(async () => {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password })
      });
      const body = await response.json();
      if (!response.ok) {
        setError(getErrorMessage(body.error ?? body));
        return;
      }

      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
        callbackUrl: "/dashboard"
      }).catch(() => null);

      if (!result || result.error) {
        setError("Account created, but automatic login failed. Please login with your new account.");
        return;
      }

      await importLocalDrafts().catch(() => null);
      window.location.href = "/dashboard";
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create Account</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-2">
          <Label>Name</Label>
          <Input value={name} onChange={(event) => setName(event.target.value)} minLength={2} required />
        </div>
        <div className="grid gap-2">
          <Label>Email</Label>
          <Input value={email} onChange={(event) => setEmail(event.target.value)} type="email" required />
        </div>
        <div className="grid gap-2">
          <Label>Password</Label>
          <Input value={password} onChange={(event) => setPassword(event.target.value)} type="password" minLength={8} required />
        </div>
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
        <Button className="w-full" onClick={register} disabled={isPending}>
          Register
        </Button>
      </CardContent>
    </Card>
  );
}
