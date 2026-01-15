// app/api/auth/logout/route.js
import { NextResponse } from "next/server";

export async function POST() {
  const cookie = `token=; HttpOnly; Path=/; Max-Age=0; SameSite=Strict`;
  return NextResponse.json({ message: "Logged out" }, { headers: { "Set-Cookie": cookie } });
}
