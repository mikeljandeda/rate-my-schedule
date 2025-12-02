// middleware.js
import { NextResponse } from "next/server";
import { verifyJWT } from "./lib/jwt";

export function middleware(req) {
  const token = req.cookies.get("jwt")?.value;
  
  let verified = false;
  if (token) {
    try {
      verified = verifyJWT(token);
    } catch (err) {
      console.warn("JWT verification failed:", err);
      verified = false;
    }
  }

  const { pathname } = req.nextUrl;

  // Define route types
  const isAuthRoute = pathname.startsWith("/login") || pathname.startsWith("/signup");
  const isProtectedRoute = pathname.startsWith("/dashboard");
  const isLandingPage = pathname === "/";

  // Protected pages require login
  if (isProtectedRoute && !verified) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  // Auth pages redirect logged-in users to dashboard
  if (isAuthRoute && verified) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  // Landing page redirects logged-in users to dashboard
  if (isLandingPage && verified) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  // Everything else allowed
  return NextResponse.next();
}

// Matcher specifies which routes this middleware should run on
export const config = {
  matcher: [
    "/",                // landing page
    "/login/:path*",    // login page and subpaths
    "/signup/:path*",   // signup page and subpaths
    "/dashboard/:path*" // dashboard and subpaths
  ],
};


