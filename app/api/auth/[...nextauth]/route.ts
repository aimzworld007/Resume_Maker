import type { NextRequest } from "next/server";
import { handlers } from "@/lib/auth";

function isLiteralWildcardAuthRequest(request: NextRequest) {
  return new URL(request.url).pathname === "/api/auth/*";
}

export function GET(request: NextRequest) {
  if (isLiteralWildcardAuthRequest(request)) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  return handlers.GET(request);
}

export function POST(request: NextRequest) {
  if (isLiteralWildcardAuthRequest(request)) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  return handlers.POST(request);
}
