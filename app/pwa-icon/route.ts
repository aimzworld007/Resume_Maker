import { NextResponse } from "next/server";

// Legacy URL kept for installed apps and the Android TWA build, which still
// point here. The icons are now static files from the brand logo pack.
export function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const size = Number(searchParams.get("size")) || 512;
  const target = searchParams.get("maskable") === "1"
    ? "/maskable-512x512.png"
    : size <= 192
      ? "/android-chrome-192x192.png"
      : "/android-chrome-512x512.png";
  return NextResponse.redirect(new URL(target, request.url), 308);
}
