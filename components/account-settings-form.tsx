"use client";

import { FormEvent, useState, useTransition } from "react";
import { signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type AccountSettingsFormProps = {
  name: string;
  username: string;
  email: string;
  image: string;
  hasPassword: boolean;
  googleConnected: boolean;
  emailVerified: boolean;
  emailChangeStatus?: string;
};

async function readMessage(response: Response, fallback: string) {
  const body = await response.json().catch(() => null);
  return response.ok ? fallback : body?.error ?? fallback;
}

export function AccountSettingsForm(props: AccountSettingsFormProps) {
  const [name, setName] = useState(props.name);
  const [username, setUsername] = useState(props.username);
  const [email, setEmail] = useState("");
  const [photo, setPhoto] = useState(props.image);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  const [message, setMessage] = useState(
    props.emailChangeStatus === "success"
      ? "Email address updated. Sign in again to refresh it everywhere."
      : props.emailChangeStatus
        ? "That email verification link is invalid, expired, or already used."
        : ""
  );
  const [isPending, startTransition] = useTransition();

  function updateName(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    startTransition(async () => {
      const response = await fetch("/api/account/name", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name })
      });
      setMessage(await readMessage(response, "Display name updated."));
    });
  }

  function requestEmailChange(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    startTransition(async () => {
      const response = await fetch("/api/account/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      });
      const body = await response.json().catch(() => null);
      if (!response.ok) {
        setMessage(body?.error ?? "Unable to request email change.");
        return;
      }
      setMessage("Verification link sent to the new email address.");
    });
  }

  function updateUsername(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    startTransition(async () => {
      const response = await fetch("/api/account/username", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username })
      });
      const body = await response.json().catch(() => null);
      if (!response.ok) {
        setMessage(body?.error ?? "Unable to update username.");
        return;
      }
      setUsername(body.user.username);
      setMessage("Permanent public link username updated.");
    });
  }

  function updatePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    startTransition(async () => {
      const response = await fetch("/api/account/password", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword })
      });
      setMessage(await readMessage(response, "Password updated."));
      if (response.ok) {
        setCurrentPassword("");
        setNewPassword("");
      }
    });
  }

  function uploadPhoto(file?: File) {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 8_000_000) {
      setMessage("Use a JPG, PNG, or WebP image under 8 MB.");
      return;
    }

    setPhotoFile(file);
    setPhoto(URL.createObjectURL(file));
  }

  function savePhoto() {
    startTransition(async () => {
      if (!photoFile && photo) {
        setMessage("Choose a new photo or remove the current one.");
        return;
      }

      const formData = new FormData();
      if (photoFile) formData.set("photo", photoFile);
      const response = await fetch("/api/account/photo", {
        method: photoFile ? "PUT" : "DELETE",
        body: photoFile ? formData : undefined
      });
      const body = await response.json().catch(() => null);
      if (!response.ok) {
        setMessage(body?.error ?? "Unable to update the profile photo.");
        return;
      }

      setPhoto(body?.photo ?? "");
      setPhotoFile(null);
      setMessage(photoFile ? "Profile photo updated." : "Profile photo removed.");
    });
  }

  function deleteAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    startTransition(async () => {
      const response = await fetch("/api/account", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmation: deleteConfirmation, currentPassword: deletePassword || undefined })
      });
      if (!response.ok) {
        setMessage(await readMessage(response, "Unable to delete account."));
        return;
      }

      await signOut({ callbackUrl: "/" });
    });
  }

  return (
    <div className="space-y-6">
      {message ? <p className="rounded-md bg-secondary p-3 text-sm">{message}</p> : null}

      <Card>
        <CardHeader>
          <CardTitle>Profile Photo</CardTitle>
          <CardDescription>This photo is used as your account image and is applied to your CV profile when one exists.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border bg-secondary text-sm text-muted-foreground">
              {photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={photo} alt="Account profile" className="h-full w-full object-cover" />
              ) : (
                "No photo"
              )}
            </div>
            <Input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => uploadPhoto(event.target.files?.[0])} />
          </div>
          <div className="flex gap-2">
            <Button type="button" onClick={savePhoto} disabled={isPending}>Save Photo</Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setPhoto("");
                setPhotoFile(null);
              }}
              disabled={isPending}
            >
              Remove
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Display Name</CardTitle>
          <CardDescription>Your account name is separate from the name shown inside each CV.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={updateName}>
            <div className="grid gap-2">
              <Label htmlFor="account-name">Name</Label>
              <Input id="account-name" value={name} onChange={(event) => setName(event.target.value)} minLength={2} required />
            </div>
            <Button type="submit" disabled={isPending}>Save Name</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Public Link Username</CardTitle>
          <CardDescription>
            Use this for a permanent public CV link such as domain.com/{username}. Changing it will break the previous permanent link.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={updateUsername}>
            <div className="grid gap-2">
              <Label htmlFor="account-username">Username</Label>
              <Input
                id="account-username"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                minLength={3}
                maxLength={30}
                autoCapitalize="none"
                autoCorrect="off"
                required
              />
              <p className="text-xs text-muted-foreground">Use 3 to 30 lowercase letters, numbers, or hyphens.</p>
            </div>
            <Button type="submit" disabled={isPending}>Save Username</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Email Address</CardTitle>
          <CardDescription>
            Current email: {props.email} · {props.emailVerified ? "Verified" : "Not verified"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={requestEmailChange}>
            <div className="grid gap-2">
              <Label htmlFor="account-email">New Email</Label>
              <Input id="account-email" value={email} onChange={(event) => setEmail(event.target.value)} type="email" required />
            </div>
            <Button type="submit" disabled={isPending}>Send Verification Link</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Connected Accounts</CardTitle>
          <CardDescription>Google connection status for this account.</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm">{props.googleConnected ? "Google account connected." : "No Google account connected."}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Change Password</CardTitle>
          <CardDescription>
            {props.hasPassword ? "Confirm your current password before choosing a new one." : "This Google-only account does not currently have a password."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {props.hasPassword ? (
            <form className="space-y-4" onSubmit={updatePassword}>
              <div className="grid gap-2">
                <Label htmlFor="current-password">Current Password</Label>
                <Input id="current-password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} type="password" minLength={8} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="new-password">New Password</Label>
                <Input id="new-password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} type="password" minLength={8} required />
              </div>
              <Button type="submit" disabled={isPending}>Update Password</Button>
            </form>
          ) : (
            <p className="text-sm text-muted-foreground">Use Google to sign in. Password creation can be added later through a verified-email flow.</p>
          )}
        </CardContent>
      </Card>

      <Card className="border-destructive/50">
        <CardHeader>
          <CardTitle>Delete Account</CardTitle>
          <CardDescription>This permanently deletes your profile, resumes, account data, and related records.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={deleteAccount}>
            {props.hasPassword ? (
              <div className="grid gap-2">
                <Label htmlFor="delete-password">Current Password</Label>
                <Input id="delete-password" value={deletePassword} onChange={(event) => setDeletePassword(event.target.value)} type="password" required />
              </div>
            ) : null}
            <div className="grid gap-2">
              <Label htmlFor="delete-confirmation">Type DELETE to confirm</Label>
              <Input id="delete-confirmation" value={deleteConfirmation} onChange={(event) => setDeleteConfirmation(event.target.value)} required />
            </div>
            <Button type="submit" variant="destructive" disabled={isPending}>Delete Account</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
