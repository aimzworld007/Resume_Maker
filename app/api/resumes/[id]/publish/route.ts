import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  buildResumeShareSnapshot,
  parseResumeShareSnapshot,
  publishResumeSchema,
  updateResumeShareSchema
} from "@/lib/resume-share";
import { createResumeShareSlug } from "@/lib/resume-share-server";
import { resumeDataSchema } from "@/schemas/resume";
import { ensureUserUsername } from "@/lib/username";

export const runtime = "nodejs";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const parsed = publishResumeSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const expiresAt = parseExpiry(parsed.data.expiresAt);
  if (expiresAt === false) {
    return NextResponse.json({ error: "Expiry date must be in the future." }, { status: 400 });
  }

  const { id } = await params;
  const resume = await prisma.resume.findFirst({
    where: { id, userId: session.user.id, isArchived: false },
    include: { share: true }
  });
  if (!resume) {
    return NextResponse.json({ error: "Resume not found." }, { status: 404 });
  }

  const data = resumeDataSchema.safeParse(resume.data);
  if (!data.success) {
    return NextResponse.json({ error: "This resume contains invalid data. Open it in the builder and save it again." }, { status: 422 });
  }

  const snapshot = buildResumeShareSnapshot(data.data, parsed.data.visibility) as unknown as Prisma.InputJsonValue;
  const username = await ensureUserUsername(session.user.id, session.user.name);
  const customSlug = parsed.data.customSlug || null;
  if (customSlug && resume.share?.slug !== customSlug) {
    const existing = await prisma.resumeShare.findUnique({ where: { slug: customSlug }, select: { resumeId: true } });
    if (existing) {
      return NextResponse.json({ error: "That custom slug is already taken." }, { status: 409 });
    }
  }

  const share = await prisma.$transaction(async (tx) => {
    const db = tx as unknown as typeof prisma;
    if (parsed.data.useUsernamePath) {
      await db.resumeShare.updateMany({
        where: { permanentUserId: session.user.id },
        data: { permanentUserId: null }
      });
    }

    return resume.share
      ? db.resumeShare.update({
          where: { resumeId: resume.id },
          data: {
            title: resume.title,
            layout: resume.layout,
            snapshot,
            slug: customSlug ?? undefined,
            isActive: true,
            allowDownload: parsed.data.allowDownload,
            permanentUserId: parsed.data.useUsernamePath ? session.user.id : null,
            expiresAt
          }
        })
      : db.resumeShare.create({
          data: {
            resumeId: resume.id,
            slug: customSlug ?? await getUniqueSlug(),
            title: resume.title,
            layout: resume.layout,
            snapshot,
            allowDownload: parsed.data.allowDownload,
            permanentUserId: parsed.data.useUsernamePath ? session.user.id : null,
            expiresAt
          }
        });
  });

  return NextResponse.json({ share: serializeShare(share, username) });
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const parsed = updateResumeShareSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const expiresAt = parseExpiry(parsed.data.expiresAt);
  if (expiresAt === false) {
    return NextResponse.json({ error: "Expiry date must be in the future." }, { status: 400 });
  }

  const { id } = await params;
  const resume = await prisma.resume.findFirst({
    where: { id, userId: session.user.id, isArchived: false },
    include: { share: true }
  });
  if (!resume?.share) {
    return NextResponse.json({ error: "Published CV not found." }, { status: 404 });
  }

  let snapshot: Prisma.InputJsonValue | undefined;
  if (parsed.data.updateSnapshot || parsed.data.visibility) {
    const data = resumeDataSchema.safeParse(resume.data);
    if (!data.success) {
      return NextResponse.json({ error: "This resume contains invalid data. Open it in the builder and save it again." }, { status: 422 });
    }

    const existing = parseResumeShareSnapshot(resume.share.snapshot, resume.share.layout);
    const visibility = parsed.data.visibility ?? existing?.visibility;
    if (!visibility) {
      return NextResponse.json({ error: "The published snapshot is invalid. Publish the CV again." }, { status: 422 });
    }
    snapshot = buildResumeShareSnapshot(data.data, visibility) as unknown as Prisma.InputJsonValue;
  }

  const username = await ensureUserUsername(session.user.id, session.user.name);
  const customSlug = parsed.data.customSlug || null;
  if (customSlug && resume.share.slug !== customSlug) {
    const existing = await prisma.resumeShare.findUnique({ where: { slug: customSlug }, select: { resumeId: true } });
    if (existing) {
      return NextResponse.json({ error: "That custom slug is already taken." }, { status: 409 });
    }
  }

  const share = await prisma.$transaction(async (tx) => {
    const db = tx as unknown as typeof prisma;
    if (parsed.data.useUsernamePath) {
      await db.resumeShare.updateMany({
        where: { permanentUserId: session.user.id },
        data: { permanentUserId: null }
      });
    }

    return db.resumeShare.update({
      where: { resumeId: resume.id },
      data: {
        title: snapshot ? resume.title : undefined,
        layout: snapshot ? resume.layout : undefined,
        snapshot,
        slug: customSlug ?? (parsed.data.rotate ? await getUniqueSlug() : undefined),
        permanentUserId: parsed.data.useUsernamePath === undefined
          ? undefined
          : parsed.data.useUsernamePath
            ? session.user.id
            : null,
        allowDownload: parsed.data.allowDownload,
        expiresAt: parsed.data.expiresAt === undefined ? undefined : expiresAt
      }
    });
  });

  return NextResponse.json({ share: serializeShare(share, username) });
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { id } = await params;
  const resume = await prisma.resume.findFirst({
    where: { id, userId: session.user.id },
    select: { id: true }
  });
  if (!resume) {
    return NextResponse.json({ error: "Resume not found." }, { status: 404 });
  }

  await prisma.resumeShare.updateMany({
    where: { resumeId: resume.id },
    data: { isActive: false }
  });

  return NextResponse.json({ ok: true });
}

async function getUniqueSlug() {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const slug = createResumeShareSlug();
    const existing = await prisma.resumeShare.findUnique({ where: { slug }, select: { id: true } });
    if (!existing) return slug;
  }

  throw new Error("Unable to create a unique public link.");
}

function parseExpiry(value: string | null | undefined) {
  if (value === undefined) return undefined;
  if (value === null) return null;

  const date = new Date(value);
  return date.getTime() > Date.now() ? date : false;
}

function serializeShare(share: {
  slug: string;
  permanentUserId: string | null;
  isActive: boolean;
  allowDownload: boolean;
  expiresAt: Date | null;
  publishedAt: Date;
  updatedAt: Date;
  viewCount: number;
  downloadCount?: number;
  lastViewedAt: Date | null;
  snapshot: unknown;
  layout: string;
}, username: string) {
  return {
    slug: share.slug,
    username,
    useUsernamePath: Boolean(share.permanentUserId),
    isActive: share.isActive,
    allowDownload: share.allowDownload,
    expiresAt: share.expiresAt,
    publishedAt: share.publishedAt,
    updatedAt: share.updatedAt,
    viewCount: share.viewCount,
    downloadCount: share.downloadCount ?? 0,
    lastViewedAt: share.lastViewedAt,
    visibility: parseResumeShareSnapshot(share.snapshot, share.layout)?.visibility
  };
}
