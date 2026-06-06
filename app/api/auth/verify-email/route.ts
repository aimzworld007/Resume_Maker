import { NextResponse } from "next/server";
import { sendWelcomeEmail } from "@/lib/email";
import { hashEmailChangeToken } from "@/lib/password";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const token = url.searchParams.get("token");
  const loginUrl = new URL("/login", request.url);

  if (!token) {
    loginUrl.searchParams.set("verified", "invalid");
    return NextResponse.redirect(loginUrl);
  }

  const tokenHash = hashEmailChangeToken(token);
  const verification = await prisma.verificationToken.findFirst({
    where: {
      token: tokenHash,
      identifier: { startsWith: "register:" },
      expires: { gt: new Date() }
    }
  });

  if (!verification) {
    loginUrl.searchParams.set("verified", "invalid");
    return NextResponse.redirect(loginUrl);
  }

  const email = verification.identifier.replace(/^register:/, "");
  const user = await prisma.user.update({
    where: { email },
    data: { emailVerified: new Date() },
    select: { email: true, name: true }
  });

  await prisma.verificationToken.deleteMany({
    where: { identifier: verification.identifier }
  });

  await sendWelcomeEmail({ email: user.email, name: user.name ?? "there" }).catch((error) => {
    console.error("Failed to send welcome email", error);
  });

  loginUrl.searchParams.set("verified", "success");
  return NextResponse.redirect(loginUrl);
}
