import { NextResponse } from "next/server";
import { verifyJWT } from "./lib/jwt";

export function middleware(req) {
  const token = req.cookies.get("jwt")?.value; // ✅ match backend cookie
  const verified = token && verifyJWT(token);

  const pathname = req.nextUrl.pathname;

  const isAuthRoute = pathname.startsWith("/login") || pathname.startsWith("/signup");
  const isProtected = pathname.startsWith("/dashboard");

  if (isProtected && !verified) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  if (isAuthRoute && verified) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/login/:path*", "/signup/:path*", "/dashboard/:path*"],
};


