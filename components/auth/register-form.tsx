"use client";

import { FormEvent, useState, useTransition } from "react";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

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

  function register(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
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
          <Button variant="outline" className="w-full" type="button" onClick={() => signIn("google", { callbackUrl: "/dashboard" }).catch(() => setError("Google login is not configured yet."))}>
            Continue with Google
          </Button>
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
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          <Button className="w-full" type="submit" disabled={isPending}>
            {isPending ? "Creating account..." : "Register"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
