import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { canUseTemplate } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";
import { resumeCreateSchema } from "@/schemas/resume";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const resumes = await prisma.resume.findMany({
    where: { userId: session.user.id, isArchived: false },
    include: { template: true },
    orderBy: { updatedAt: "desc" }
  });

  return NextResponse.json({ resumes });
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Guests cannot save resumes." }, { status: 401 });
  }

  const limit = rateLimit(`resume:create:${session.user.id}`, 30, 60_000);
  if (!limit.ok) return NextResponse.json({ error: "Too many requests." }, { status: 429 });

  const parsed = resumeCreateSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const template = parsed.data.templateId
    ? await prisma.template.findUnique({ where: { id: parsed.data.templateId } })
    : null;

  if (template) {
    const subscriptions = await prisma.subscription.findMany({ where: { userId: session.user.id } });
    if (!canUseTemplate(template.tier, subscriptions)) {
      return NextResponse.json({ error: "Premium template required." }, { status: 403 });
    }
  }

  const resume = await prisma.resume.create({
    data: {
      userId: session.user.id,
      title: parsed.data.title,
      templateId: parsed.data.templateId,
      layout: parsed.data.layout,
      data: parsed.data.data,
      versions: {
        create: {
          data: parsed.data.data,
          layout: parsed.data.layout,
          note: "API create"
        }
      }
    }
  });

  return NextResponse.json({ resume }, { status: 201 });
}
