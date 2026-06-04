import { AssetKind } from "@prisma/client";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getPrivateObject } from "@/lib/r2";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { id } = await params;
  const asset = await prisma.asset.findFirst({
    where: {
      id,
      userId: session.user.id,
      kind: AssetKind.PROFILE_PHOTO,
      deletedAt: null
    }
  });
  if (!asset) {
    return NextResponse.json({ error: "Asset not found." }, { status: 404 });
  }

  try {
    const object = await getPrivateObject(asset.storageKey);
    if (!object.Body) {
      return NextResponse.json({ error: "Asset not found." }, { status: 404 });
    }

    return new Response(object.Body.transformToWebStream() as ReadableStream, {
      headers: {
        "Content-Type": asset.mimeType,
        "Content-Length": String(asset.size),
        "Cache-Control": "private, max-age=300"
      }
    });
  } catch {
    return NextResponse.json({ error: "Unable to load the asset." }, { status: 503 });
  }
}
