// app/api/messages/student/route.js
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { connectToDatabase } from "@/lib/mongoose";
import User from "@/models/User";
import Message from "@/models/Message";
import { verifyToken } from "@/lib/jwt";

export async function GET(req) {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;
  if (!token) return NextResponse.json({ message: "Not authenticated" }, { status: 401 });

  let payload;
  try {
    payload = verifyToken(token);
  } catch (err) {
    return NextResponse.json({ message: "Invalid token" }, { status: 401 });
  }

  if (payload.role !== "student") {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  await connectToDatabase();
  const student = await User.findById(payload._id);
  if (!student) return NextResponse.json({ message: "Student not found" }, { status: 404 });

  const section = student.section;
  if (!section) return NextResponse.json({ message: "Student has no section" }, { status: 400 });

  const messages = await Message.find({ section }).sort({ timestamp: -1 });

  return NextResponse.json({ section, messages, name: student.name }, { status: 200 });
}
