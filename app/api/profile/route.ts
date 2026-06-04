import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { resumeDataSchema } from "@/schemas/resume";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const profile = await prisma.candidateProfile.findUnique({
    where: { userId: session.user.id }
  });

  return NextResponse.json({ profile });
}

export async function PUT(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const parsed = resumeDataSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const profile = await prisma.$transaction(async (transaction) => {
    const savedProfile = await transaction.candidateProfile.upsert({
      where: { userId: session.user.id },
      create: {
        userId: session.user.id,
        data: parsed.data
      },
      update: {
        data: parsed.data
      }
    });
    await transaction.user.update({
      where: { id: session.user.id },
      data: { image: parsed.data.personalInfo.photo || null }
    });
    return savedProfile;
  });

  return NextResponse.json({ profile });
}
