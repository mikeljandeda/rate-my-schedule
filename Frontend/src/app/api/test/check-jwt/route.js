import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { extractUserFromToken } from "@/lib/jwt"; // your helper function

export async function GET() {
  const cookieStore = await cookies(); // ✅ await here

  // Get JWT from cookie
  const token = cookieStore.get?.("jwt")?.value || cookieStore["jwt"]?.value;

  if (!token) {
    return NextResponse.json(
      { status: "failed", message: "JWT token not found in cookie" },
      { status: 401 }
    );
  }

  // Extract user info from JWT
  const user = extractUserFromToken(token);

  if (!user) {
    return NextResponse.json(
      { status: "failed", message: "Invalid or expired token" },
      { status: 401 }
    );
  }

  return NextResponse.json({
    status: "success",
    message: "JWT token is valid",
    user_email: user.user_email,
    user_name: user.username,
    user_fullname: user.fullname
  });
}
