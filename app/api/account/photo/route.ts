import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { resumeDataSchema } from "@/schemas/resume";

const schema = z.object({
  photo: z
    .string()
    .max(1_500_000)
    .refine((value) => !value || value.startsWith("data:image/") || /^https:\/\//i.test(value), "Invalid image.")
});

export async function PUT(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Use a valid image under 1.5 MB." }, { status: 400 });
  }

  const profile = await prisma.candidateProfile.findUnique({ where: { userId: session.user.id } });
  const profileData = profile ? resumeDataSchema.safeParse(profile.data) : null;

  await prisma.$transaction([
    prisma.user.update({
      where: { id: session.user.id },
      data: { image: parsed.data.photo || null }
    }),
    ...(profile && profileData?.success
      ? [
          prisma.candidateProfile.update({
            where: { userId: session.user.id },
            data: {
              data: {
                ...profileData.data,
                personalInfo: {
                  ...profileData.data.personalInfo,
                  photo: parsed.data.photo
                }
              }
            }
          })
        ]
      : [])
  ]);

  return NextResponse.json({ ok: true });
}
