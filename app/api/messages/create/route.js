// app/api/messages/create/route.js
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { connectToDatabase } from "@/lib/mongoose";
import User from "@/models/User";
import Message from "@/models/Message";
import Course from "@/models/Course";
import { verifyToken } from "@/lib/jwt";

export async function POST(req) {
  const body = await req.json();
  const { _id, section, subject, message: text } = body;

  // read token cookie
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) return NextResponse.json({ message: "Not authenticated" }, { status: 401 });

  let payload;
  try {
    payload = verifyToken(token);
  } catch (err) {
    return NextResponse.json({ message: "Invalid token" }, { status: 401 });
  }

  if (payload.role !== "faculty") {
    return NextResponse.json({ message: "Only faculty can post announcements" }, { status: 403 });
  }

  await connectToDatabase();

  // ensure faculty exists and owns section
  const faculty = await User.findById(payload._id);
  if (!faculty || !faculty.sections.includes(section)) {
    return NextResponse.json({ message: "Faculty not assigned to this section" }, { status: 403 });
  }

  // Verify faculty is assigned to this course
  if (!faculty.courses || !faculty.courses.includes(subject)) {
    return NextResponse.json({ message: "Faculty not assigned to this course" }, { status: 403 });
  }

  // Verify the course exists
  const course = await Course.findById(subject);
  if (!course) {
    return NextResponse.json({ message: "Course not found" }, { status: 404 });
  }

  try {
    await Message.create({
      _id,
      section,
      subject,
      message: text,
      createdBy: faculty._id,
      timestamp: new Date()
    });

    return NextResponse.json({ message: "Announcement created" }, { status: 201 });
  } catch (err) {
    console.error("Error creating announcement:", err);
    return NextResponse.json({ message: err.message || "Error creating announcement" }, { status: 500 });
  }
}

