// middleware.js
import { NextResponse } from "next/server";
import { NextRequest } from "next/server";
import { verifyToken } from "./lib/jwt";

export function middleware(req = NextRequest) {
  const { pathname } = req.nextUrl;

  // apply middleware only to app pages you want protected
  const protectedPaths = ["/student", "/faculty", "/api/messages/create"];
  const mustProtect = protectedPaths.some((p) => pathname.startsWith(p));

  if (!mustProtect) return NextResponse.next();

  const token = req.cookies.get("token")?.value;
  if (!token) {
    const loginUrl = new URL("/login", req.url);
    return NextResponse.redirect(loginUrl);
  }

  try {
    const payload = verifyToken(token);
    // optionally check role vs path (e.g., only faculty for /faculty)
    if (pathname.startsWith("/faculty") && payload.role !== "faculty") {
      return NextResponse.redirect(new URL("/unauthorized", req.url));
    }
    if (pathname.startsWith("/student") && payload.role !== "student") {
      return NextResponse.redirect(new URL("/unauthorized", req.url));
    }
    return NextResponse.next();
  } catch (err) {
    const loginUrl = new URL("/login", req.url);
    return NextResponse.redirect(loginUrl);
  }
}

// configure matcher if you want explicit patterns (optional)
export const config = {
  matcher: ["/student/:path*", "/faculty/:path*", "/api/messages/create"]
};
