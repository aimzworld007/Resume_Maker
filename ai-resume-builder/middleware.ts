import { NextResponse } from "next/server";

export default function middleware(request: Request) {
  const url = new URL(request.url);
  const pathname = url.pathname;
  const hasSession =
    request.headers.get("cookie")?.includes("authjs.session-token") ||
    request.headers.get("cookie")?.includes("__Secure-authjs.session-token");

  if ((pathname.startsWith("/dashboard") || pathname.startsWith("/admin")) && !hasSession) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*"]
};
