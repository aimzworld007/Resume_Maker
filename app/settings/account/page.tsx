import { redirect } from "next/navigation";
import { AssetKind } from "@prisma/client";
import { AccountSettingsForm } from "@/components/account-settings-form";
import { DashboardShell } from "@/components/dashboard-shell";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getAssetPhotoUrl } from "@/lib/resume-assets";
import { ensureUserUsername } from "@/lib/username";

export const dynamic = "force-dynamic";

export default async function AccountSettingsPage({
  searchParams
}: {
  searchParams: Promise<{ emailChange?: string }>;
}) {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login?callbackUrl=/settings/account");
  }

  const [user, profilePhoto, params, username] = await Promise.all([
    prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        name: true,
        email: true,
        image: true,
        emailVerified: true,
        passwordHash: true,
        accounts: { select: { provider: true } },
        candidateProfile: {
          select: {
            photoAsset: {
              select: { id: true, deletedAt: true }
            }
          }
        }
      }
    }),
    prisma.asset.findFirst({
      where: { userId: session.user.id, kind: AssetKind.PROFILE_PHOTO, deletedAt: null },
      orderBy: { createdAt: "desc" },
      select: { id: true }
    }),
    searchParams,
    ensureUserUsername(session.user.id, session.user.name)
  ]);
  if (!user) {
    redirect("/login");
  }

  return (
    <DashboardShell>
      <div className="mb-6">
        <p className="text-sm text-muted-foreground">Settings</p>
        <h1 className="text-3xl font-bold">Account Settings</h1>
        <p className="mt-2 text-muted-foreground">Manage sign-in details, your account image, and account security.</p>
      </div>
      <AccountSettingsForm
        name={user.name ?? ""}
        username={username}
        email={user.email}
        image={
          user.candidateProfile?.photoAsset && !user.candidateProfile.photoAsset.deletedAt
            ? getAssetPhotoUrl(user.candidateProfile.photoAsset.id)
            : profilePhoto
              ? getAssetPhotoUrl(profilePhoto.id)
              : ""
        }
        hasPassword={Boolean(user.passwordHash)}
        googleConnected={user.accounts.some((account) => account.provider === "google")}
        emailVerified={Boolean(user.emailVerified)}
        emailChangeStatus={params.emailChange}
      />
    </DashboardShell>
  );
}
