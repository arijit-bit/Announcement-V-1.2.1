// app/api/messages/faculty/route.js
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { connectToDatabase } from "@/lib/mongoose";
import Message from "@/models/Message";
import Course from "@/models/Course";
import { verifyToken } from "@/lib/jwt";

export async function GET(req) {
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
        return NextResponse.json({ message: "Only faculty can access this" }, { status: 403 });
    }

    await connectToDatabase();

    try {
        // Fetch all messages created by this faculty
        const messages = await Message.find({ createdBy: payload._id })
            .sort({ timestamp: -1 }) // Most recent first
            .lean();

        // Get course details for the messages
        const courseIds = [...new Set(messages.map(m => m.subject))];
        const courses = await Course.find({ _id: { $in: courseIds } }).lean();
        const courseMap = {};
        courses.forEach(c => {
            courseMap[c._id] = c.name;
        });

        // Add course name to each message
        const messagesWithCourse = messages.map(m => ({
            ...m,
            courseName: courseMap[m.subject] || m.subject
        }));

        return NextResponse.json({ messages: messagesWithCourse }, { status: 200 });
    } catch (err) {
        console.error("Error fetching faculty messages:", err);
        return NextResponse.json({ message: err.message || "Error fetching messages" }, { status: 500 });
    }
}
