// app/api/auth/login/route.js
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongoose";
import User from "@/models/User";
import { signToken } from "@/lib/jwt";
import { verifyPassword } from "@/lib/password";

export async function POST(req) {
  const { _id, password } = await req.json();

  await connectToDatabase();

  // Find user by ID first
  const user = await User.findById(_id);

  // If user not found
  if (!user) {
    return NextResponse.json({ message: "User not found" }, { status: 401 });
  }

  // Verify password using bcrypt
  const isValidPassword = await verifyPassword(password, user.password);
  if (!isValidPassword) {
    return NextResponse.json({ message: "Password mismatched" }, { status: 401 });
  }

  const payload = {
    _id: user._id,
    role: user.role,
    section: user.section || null,
    sections: user.sections || []
  };

  const token = signToken(payload);

  const maxAge = 2 * 60 * 60; // 2 hours in seconds
  const isProd = process.env.NODE_ENV === "production";
  // Set cookie flags: HttpOnly, Path=/, Max-Age, SameSite, Secure only in prod
  const cookie = `token=${token}; HttpOnly; Path=/; Max-Age=${maxAge}; SameSite=Strict${isProd ? "; Secure" : ""}`;

  return NextResponse.json(
    { message: "Login successful", user: payload },
    {
      status: 200,
      headers: {
        "Set-Cookie": cookie
      }
    }
  );
}
