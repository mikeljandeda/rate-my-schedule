import { NextResponse } from "next/server";
import { generateCsrfToken } from "@/lib/csrf";

export async function GET() {
  const token = generateCsrfToken();

  // Create a new response and attach the cookie here
  const res = NextResponse.json({ csrfToken: token });

  // ✅ This is the correct place to set cookies in App Router
  res.cookies.set("csrfToken", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 60 *60,
  });

  return res;
}
