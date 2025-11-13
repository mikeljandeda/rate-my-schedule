import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function GET() {
  // ✅ await the cookies() call
  const cookieStore = await cookies(); 

  // Access the cookie safely
  const csrfCookie = cookieStore.get?.("csrfToken")?.value || cookieStore["csrfToken"]?.value;

  return NextResponse.json({
    cookieExists: !!csrfCookie,
    csrfCookie: csrfCookie || null,
  });
}
