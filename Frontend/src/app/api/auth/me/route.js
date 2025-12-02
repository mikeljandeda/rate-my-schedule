import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { extractUserFromToken } from "@/lib/jwt"; // you already have this

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get("jwt")?.value;

  if (!token) {
    return NextResponse.json(
      { user: null, error: "Not logged in" },
      { status: 401 }
    );
  }

  const user = extractUserFromToken(token);

  if (!user) {
    return NextResponse.json(
      { user: null, error: "Invalid token" },
      { status: 401 }
    );
  }

  return NextResponse.json({ user }, { status: 200 });
}
