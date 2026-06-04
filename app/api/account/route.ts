import { compare } from "bcryptjs";
import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { deletePrivateObject } from "@/lib/r2";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  confirmation: z.literal("DELETE"),
  currentPassword: z.string().max(128).optional()
});

export async function DELETE(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: 'Type "DELETE" to confirm account deletion.' }, { status: 400 });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      passwordHash: true,
      emailVerified: true,
      accounts: { select: { provider: true } },
      subscriptions: {
        where: {
          stripeSubscriptionId: { not: null },
          status: { in: ["ACTIVE", "TRIALING", "PAST_DUE"] }
        },
        select: { id: true }
      }
    }
  });
  if (!user) {
    return NextResponse.json({ error: "Account not found." }, { status: 404 });
  }

  if (user.passwordHash) {
    if (!parsed.data.currentPassword || !(await compare(parsed.data.currentPassword, user.passwordHash))) {
      return NextResponse.json({ error: "Current password is required and must be correct." }, { status: 403 });
    }
  } else if (!user.emailVerified || !user.accounts.some((account) => account.provider === "google")) {
    return NextResponse.json({ error: "This account requires verified Google identity before deletion." }, { status: 403 });
  }

  if (user.subscriptions.length) {
    return NextResponse.json({ error: "Cancel your active subscription before deleting your account." }, { status: 409 });
  }

  const assets = await prisma.asset.findMany({
    where: { userId: session.user.id },
    select: { storageKey: true }
  });

  await prisma.$transaction([
    prisma.coverLetter.deleteMany({ where: { userId: session.user.id } }),
    prisma.atsReport.deleteMany({ where: { userId: session.user.id } }),
    prisma.resume.deleteMany({ where: { userId: session.user.id } }),
    prisma.user.delete({ where: { id: session.user.id } })
  ]);
  await Promise.allSettled(assets.map((asset) => deletePrivateObject(asset.storageKey)));
  return NextResponse.json({ ok: true });
}
