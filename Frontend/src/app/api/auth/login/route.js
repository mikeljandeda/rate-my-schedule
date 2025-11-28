/* Some example code just to understand flow*/
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyCsrfToken } from "@/lib/csrf";
import * as DB from "@/lib/db";
import { signToken } from "@/lib/jwt"; // updated import

export async function POST(req) {
  const cookieStore = await cookies(); // await here
  const csrfCookie = cookieStore.get?.("csrfToken")?.value || cookieStore["csrfToken"]?.value;
  const csrfHeader = req.headers.get("X-CSRFToken");

  if (!csrfHeader || !verifyCsrfToken(csrfHeader, csrfCookie)) {
    return NextResponse.json({ error: "Invalid CSRF token" }, { status: 403 });
  }
  const body = await req.json();
  const email = body.email.trim();
  const password = body.password;

  console.log(`${email}, ${password}`);

  const status = await DB.checkLogin(email, password);
  console.log(status)
  if (status === true){
    const uname = await DB.getUsernameByEmail(email);
    const FullName = await DB.getFullNameByEmail(email);
    console.log("credentials are true")

    const token = signToken({user_email: email, username: uname, fullname: FullName }, "6w")   // setting the token valid for 6 weeks
    const res = NextResponse.json(
      { status: "success", message: "Login successful" },
      { status: 200 }
    );
    // Set HttpOnly cookie
    res.cookies.set("jwt", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 6 * 7 * 24 * 60 * 60, // 6 weeks in seconds
    });
    return res;
  }else{
    return NextResponse.json(
      {
        status: 'Failed',
        message: "Incorect Login Credentials"
      },
      {
        status: 401
      }
    )
  }


}
