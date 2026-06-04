import { NextResponse } from "next/server";

export default function middleware(request: Request) {
  const url = new URL(request.url);
  const pathname = url.pathname;
  const cookies = request.headers.get("cookie") ?? "";
  const hasSession =
    cookies.includes("authjs.session-token") ||
    cookies.includes("__Secure-authjs.session-token") ||
    cookies.includes("next-auth.session-token") ||
    cookies.includes("__Secure-next-auth.session-token");

  if (
    (pathname.startsWith("/dashboard") ||
      pathname.startsWith("/profile") ||
      pathname.startsWith("/settings") ||
      pathname.startsWith("/admin")) &&
    !hasSession
  ) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/profile/:path*", "/settings/:path*", "/admin/:path*"]
};
