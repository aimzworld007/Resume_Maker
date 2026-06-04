"use client";

import { FormEvent, useState, useTransition } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function ResetPasswordForm({ email, initialOtp = "" }: { email: string; initialOtp?: string }) {
  const [otp, setOtp] = useState(initialOtp);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [codeVerified, setCodeVerified] = useState(false);
  const [complete, setComplete] = useState(false);
  const [isPending, startTransition] = useTransition();

  function verifyCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    startTransition(async () => {
      const response = await fetch("/api/auth/verify-reset-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp })
      });
      const body = await response.json();

      if (!response.ok) {
        setError(typeof body.error === "string" ? body.error : "Unable to verify the code.");
        return;
      }

      setCodeVerified(true);
    });
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    startTransition(async () => {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp, password })
      });
      const body = await response.json();

      if (!response.ok) {
        setError(typeof body.error === "string" ? body.error : "Unable to reset your password.");
        return;
      }

      setComplete(true);
    });
  }

  if (!email) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Reset Password</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">Request a password reset code before setting a new password.</p>
          <Button asChild className="w-full">
            <Link href="/forgot-password">Request a Reset Code</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (complete) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Password Updated</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">Your password has been reset. You can now log in.</p>
          <Button asChild className="w-full">
            <Link href="/login">Login</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Reset Password</CardTitle>
      </CardHeader>
      <CardContent>
        <form className="space-y-4" onSubmit={codeVerified ? submit : verifyCode}>
          <p className="text-sm text-muted-foreground">
            Enter the six-digit code sent to {email}. The code expires in 10 minutes.
          </p>
          <div className="grid gap-2">
            <Label htmlFor="reset-otp">Reset Code</Label>
            <Input
              id="reset-otp"
              value={otp}
              onChange={(event) => {
                setOtp(event.target.value.replace(/\D/g, "").slice(0, 6));
                setCodeVerified(false);
              }}
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="\d{6}"
              maxLength={6}
              required
            />
          </div>
          {codeVerified ? (
            <>
              <p className="rounded-md bg-secondary p-3 text-sm">Code verified. Choose a new password.</p>
              <div className="grid gap-2">
                <Label htmlFor="new-password">New Password</Label>
                <Input
                  id="new-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="confirm-password">Confirm New Password</Label>
                <Input
                  id="confirm-password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  required
                />
              </div>
            </>
          ) : null}
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          <Button className="w-full" type="submit" disabled={isPending}>
            {isPending ? (codeVerified ? "Updating..." : "Verifying...") : (codeVerified ? "Update Password" : "Verify Code")}
          </Button>
          <Button asChild className="w-full" type="button" variant="outline">
            <Link href="/forgot-password">Request a New Code</Link>
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
