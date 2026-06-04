import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { hashEmailChangeToken } from "@/lib/password";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const token = url.searchParams.get("token");
  const settingsUrl = new URL("/settings/account", request.url);

  if (!token) {
    settingsUrl.searchParams.set("emailChange", "invalid");
    return NextResponse.redirect(settingsUrl);
  }

  const change = await prisma.emailChangeToken.findFirst({
    where: {
      tokenHash: hashEmailChangeToken(token),
      usedAt: null,
      expires: { gt: new Date() }
    }
  });
  if (!change) {
    settingsUrl.searchParams.set("emailChange", "invalid");
    return NextResponse.redirect(settingsUrl);
  }

  try {
    await prisma.$transaction([
      prisma.user.update({
        where: { id: change.userId },
        data: { email: change.newEmail, emailVerified: new Date() }
      }),
      prisma.emailChangeToken.update({
        where: { id: change.id },
        data: { usedAt: new Date() }
      })
    ]);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      settingsUrl.searchParams.set("emailChange", "used");
      return NextResponse.redirect(settingsUrl);
    }
    throw error;
  }

  settingsUrl.searchParams.set("emailChange", "success");
  return NextResponse.redirect(settingsUrl);
}
