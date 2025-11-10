import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyCsrfToken } from "@/lib/csrf";
import * as DB from "@/lib/db";

export async function POST(req) {
  const cookieStore = await cookies(); // ✅ await here
  const csrfCookie = cookieStore.get?.("csrfToken")?.value || cookieStore["csrfToken"]?.value;
  const csrfHeader = req.headers.get("X-CSRFToken");

  if (!csrfHeader || !verifyCsrfToken(csrfHeader, csrfCookie)) {
    return NextResponse.json({ error: "Invalid CSRF token" }, { status: 403 });
  }

  const body = await req.json();
  const fullname = body.fullname;
  const email = body.email;
  const uname = body.username;
  const password = body.password;
  console.log(`${fullname}, ${email}, ${uname}, ${password}`)

  const status = await DB.addClient(email, fullname, password, uname, "client");
  console.log(status)

  if (status === true){
    return NextResponse.json(
        {
            status: 'success',
            message: "Account Succesfully Created"
        },
        {
            status : 201,
        }
    )
  } else if (status === false){
     return NextResponse.json(
        {
            status: 'failed',
            message: "Could not register account!"
        },
        {
            status : 501,
        }
    )
   

  }else if (status === "exist"){
    return NextResponse.json(
        {
            status: 'failed',
            message: "Account already exist or username duplicate"
        },
        {
            status : 501,
        }
    )
  }

}
