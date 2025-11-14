import { NextResponse } from "next/server";

export async function POST() {


  const res = NextResponse.json(
    { status: "success", message: "Cookie deleted" },
    { status: 200 }
  );
  // Delete the cookie completely
  res.cookies.delete("jwt");

  return res;
}
