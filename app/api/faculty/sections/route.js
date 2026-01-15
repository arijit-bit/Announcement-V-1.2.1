// app/api/faculty/sections/route.js
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { connectToDatabase } from "@/lib/mongoose";
import User from "@/models/User";
import { verifyToken } from "@/lib/jwt";

export async function GET() {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    if (!token) {
        return NextResponse.json({ message: "Not authenticated" }, { status: 401 });
    }

    let payload;
    try {
        payload = verifyToken(token);
    } catch (err) {
        return NextResponse.json({ message: "Invalid token" }, { status: 401 });
    }

    if (payload.role !== "faculty") {
        return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    await connectToDatabase();
    const faculty = await User.findById(payload._id);

    if (!faculty) {
        return NextResponse.json({ message: "Faculty not found" }, { status: 404 });
    }

    return NextResponse.json({
        name: faculty.name,
        sections: faculty.sections || []
    }, { status: 200 });
}
