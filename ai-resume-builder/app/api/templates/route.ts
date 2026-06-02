import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const templates = await prisma.template.findMany({
    where: { isActive: true },
    orderBy: [{ tier: "asc" }, { name: "asc" }]
  });

  return NextResponse.json({ templates });
}
