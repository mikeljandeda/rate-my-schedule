import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { extractUserFromToken } from "@/lib/jwt";

export async function GET() {
  // Await cookies() in App Router API route
  const cookieStore = await cookies();

  // Get JWT from cookie
  const token = cookieStore.get("jwt")?.value;

  if (!token) {
    return NextResponse.json(
      { authenticated: false, message: "JWT token not found" },
      { status: 401 }
    );
  }

  // Extract user info from JWT
  const user = extractUserFromToken(token);

  if (!user) {
    return NextResponse.json(
      { authenticated: false, message: "Invalid or expired token" },
      { status: 401 }
    );
  }

  return NextResponse.json({ authenticated: true, user });
}



