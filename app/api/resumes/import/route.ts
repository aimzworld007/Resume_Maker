import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getFeatureFlags, getUsageLimits } from "@/lib/edge-config";
import { prisma } from "@/lib/prisma";
import { assertResumePhotoOwnership, prepareResumeDataForStorage, storeInlineResumePhoto } from "@/lib/resume-assets";
import { buildResumeTitle } from "@/lib/resume-title";
import { localDraftImportSchema, localDraftSchema } from "@/schemas/resume";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const [features, limits] = await Promise.all([getFeatureFlags(), getUsageLimits()]);
  if (!features.guestDrafts || !features.autoImportDrafts) {
    return NextResponse.json({ imported: [], skipped: [], disabled: true });
  }

  const parsed = localDraftImportSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const rawDrafts = parsed.data.drafts.slice(0, limits.guestDrafts);
  const imported: Array<{ localId: string; serverId: string; action: "created" | "updated" | "kept" }> = [];
  const skipped: Array<{ localId: string; reason: string }> = [];

  for (const rawDraft of rawDrafts) {
    const draftParse = localDraftSchema.safeParse(rawDraft);
    if (!draftParse.success) {
      const localId =
        typeof rawDraft === "object" && rawDraft && "localId" in rawDraft
          ? String(rawDraft.localId)
          : "unknown";
      skipped.push({ localId, reason: "Draft is incomplete or invalid." });
      continue;
    }

    let draft = draftParse.data;
    try {
      draft = {
        ...draft,
        data: await storeInlineResumePhoto(draft.data, session.user.id)
      };
      await assertResumePhotoOwnership(draft.data, session.user.id);
    } catch (error) {
      skipped.push({
        localId: draft.localId,
        reason: error instanceof Error ? error.message : "Invalid profile photo."
      });
      continue;
    }
    const storedData = prepareResumeDataForStorage(draft.data);
    const template = draft.templateId
      ? await prisma.template.findUnique({ where: { id: draft.templateId } })
      : null;

    const existing = draft.serverId
      ? await prisma.resume.findFirst({ where: { id: draft.serverId, userId: session.user.id, isArchived: false } })
      : await prisma.resume.findFirst({
          where: { userId: session.user.id, clientDraftId: draft.localId, isArchived: false }
        });

    const localUpdatedAt = draft.updatedAt ? new Date(draft.updatedAt) : null;

    if (existing) {
      if (localUpdatedAt && localUpdatedAt <= existing.updatedAt) {
        imported.push({ localId: draft.localId, serverId: existing.id, action: "kept" });
        continue;
      }

      const resume = await prisma.resume.update({
        where: { id: existing.id },
        data: {
          title: buildResumeTitle(storedData),
          templateId: template?.id ?? null,
          clientDraftId: draft.localId,
          layout: draft.layout,
          data: storedData,
          versions: {
            create: {
              data: storedData,
              layout: draft.layout,
              note: "Local draft import"
            }
          }
        }
      });

      imported.push({ localId: draft.localId, serverId: resume.id, action: "updated" });
      continue;
    }

    const resume = await prisma.resume.create({
      data: {
        userId: session.user.id,
        clientDraftId: draft.localId,
        title: buildResumeTitle(storedData),
        templateId: template?.id ?? null,
        layout: draft.layout,
        data: storedData,
        versions: {
          create: {
            data: storedData,
            layout: draft.layout,
            note: "Local draft import"
          }
        }
      }
    });

    imported.push({ localId: draft.localId, serverId: resume.id, action: "created" });
  }

  return NextResponse.json({ imported, skipped });
}
