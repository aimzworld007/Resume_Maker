import { Prisma } from "@prisma/client";
import { after, NextResponse } from "next/server";
import { z } from "zod";
import { sendWelcomeEmail } from "@/lib/email";
import { hashPassword } from "@/lib/password";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";
import { createUniqueUsername } from "@/lib/username";

const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(120),
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters.").max(128)
});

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

  const email = parsed.data.email.toLowerCase();
  try {
    const user = await prisma.user.create({
      data: {
        name: parsed.data.name,
        username: await createUniqueUsername(parsed.data.name),
        email,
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

    after(() =>
      sendWelcomeEmail({ email: user.email, name: user.name ?? "there" }).catch((error) => {
        console.error("Failed to send welcome email", error);
      })
    );

    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json({ error: "Email is already registered." }, { status: 409 });
    }

    throw error;
  }
}
