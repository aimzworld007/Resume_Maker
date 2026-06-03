import { NextResponse } from "next/server";
import { authSecret } from "@/lib/env";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const email = url.searchParams.get("email")?.trim().toLowerCase();

  const result: {
    authSecret: boolean;
    database: "ok" | "error";
    user?: {
      exists: boolean;
      hasPassword: boolean;
    };
    error?: string;
  } = {
    authSecret: Boolean(authSecret),
    database: "ok"
  };

  try {
    await prisma.$queryRaw`SELECT 1`;

    if (email) {
      const user = await prisma.user.findUnique({
        where: { email },
        select: { id: true, passwordHash: true }
      });
      result.user = {
        exists: Boolean(user),
        hasPassword: Boolean(user?.passwordHash)
      };
    }
  } catch (error) {
    result.database = "error";
    result.error = error instanceof Error ? error.message : "Unknown database error";
  }

  return NextResponse.json(result);
}
