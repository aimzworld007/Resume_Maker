import crypto from "node:crypto";
import { Prisma } from "@prisma/client";
import { after, NextResponse } from "next/server";
import { z } from "zod";
import { sendAccountActivationEmail, sendWelcomeEmail } from "@/lib/email";
import { hashEmailChangeToken, hashPassword } from "@/lib/password";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";
import { createUniqueUsername } from "@/lib/username";
import { verifyMathCaptcha } from "@/lib/math-captcha";

const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(120),
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters.").max(128),
  captchaToken: z.string().optional(),
  captchaAnswer: z.string().optional()
});

const familiarEmailDomains = new Set([
  "gmail.com",
  "googlemail.com",
  "outlook.com",
  "hotmail.com",
  "live.com",
  "msn.com",
  "yahoo.com",
  "ymail.com",
  "icloud.com",
  "me.com",
  "mac.com",
  "proton.me",
  "protonmail.com",
  "aol.com"
]);

function requiresEmailActivation(email: string) {
  const domain = email.split("@")[1]?.toLowerCase() ?? "";
  const configuredDomains = process.env.FAMILIAR_EMAIL_DOMAINS?.split(",")
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean);
  const allowedDomains = configuredDomains?.length ? new Set(configuredDomains) : familiarEmailDomains;

  return !allowedDomains.has(domain);
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for") ?? "local";
  const limit = rateLimit(`register:${ip}`, 5, 60_000);
  if (!limit.ok) {
    return NextResponse.json({ error: "Too many registration attempts." }, { status: 429 });
  }

  const parsed = registerSchema.safeParse(await request.json());
  if (!parsed.success) {
    const fieldErrors = parsed.error.flatten().fieldErrors;
    const error =
      fieldErrors.name?.[0] ??
      fieldErrors.email?.[0] ??
      fieldErrors.password?.[0] ??
      "Please check your registration details.";

    return NextResponse.json({ error, fieldErrors }, { status: 400 });
  }

  if (!verifyMathCaptcha(parsed.data.captchaToken, parsed.data.captchaAnswer)) {
    return NextResponse.json({ error: "Security answer is incorrect. Please try the new question." }, { status: 400 });
  }

  const email = parsed.data.email.toLowerCase();
  const existingUser = await prisma.user.findUnique({
    where: { email },
    select: { id: true, emailVerified: true, passwordHash: true }
  });
  if (existingUser) {
    const pendingVerification = await prisma.verificationToken.findFirst({
      where: {
        identifier: `register:${email}`,
        expires: { gt: new Date() }
      },
      select: { token: true }
    });

    return NextResponse.json(
      {
        error: pendingVerification
          ? "Check your inbox to activate this account before signing in."
          : "Email is already registered.",
        userExists: true,
        pendingVerification: Boolean(pendingVerification)
      },
      { status: 409 }
    );
  }

  const needsActivation = requiresEmailActivation(email);
  const verificationToken = needsActivation ? crypto.randomBytes(32).toString("hex") : null;

  try {
    const user = await prisma.$transaction(async (tx) => {
      const createdUser = await tx.user.create({
        data: {
          name: parsed.data.name,
          username: await createUniqueUsername(parsed.data.name),
          email,
          emailVerified: needsActivation ? null : new Date(),
          passwordHash: await hashPassword(parsed.data.password),
          subscriptions: {
            create: {
              plan: "FREE",
              status: "ACTIVE"
            }
          }
        },
        select: { id: true, email: true, name: true }
      });

      if (verificationToken) {
        await tx.verificationToken.create({
          data: {
            identifier: `register:${email}`,
            token: hashEmailChangeToken(verificationToken),
            expires: new Date(Date.now() + 24 * 60 * 60 * 1000)
          }
        });
      }

      return createdUser;
    });

    if (verificationToken) {
      after(() =>
        sendAccountActivationEmail({ email: user.email, name: user.name ?? "there", token: verificationToken }).catch((error) => {
          console.error("Failed to send account activation email", error);
        })
      );
    } else {
      after(() =>
        sendWelcomeEmail({ email: user.email, name: user.name ?? "there" }).catch((error) => {
          console.error("Failed to send welcome email", error);
        })
      );
    }

    return NextResponse.json({ user, requiresVerification: needsActivation }, { status: 201 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json({ error: "Email is already registered." }, { status: 409 });
    }

    throw error;
  }
}
