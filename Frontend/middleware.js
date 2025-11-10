import { NextResponse } from "next/server";
import { verifyJWT } from "./lib/jwt";

export function middleware(req) {
  const token = req.cookies.get("auth")?.value;
  const verified = token && verifyJWT(token);

  const isAuthRoute = req.nextUrl.pathname.startsWith("/(auth)");
  const isProtected = req.nextUrl.pathname.startsWith("/(dashboard)");

  if (isProtected && !verified)
    return NextResponse.redirect(new URL("/(auth)/login", req.url));

  if (isAuthRoute && verified)
    return NextResponse.redirect(new URL("/(dashboard)/dashboard", req.url));

  return NextResponse.next();
}

export const config = {
  matcher: ["/(auth)/:path*", "/(dashboard)/:path*"],
};

