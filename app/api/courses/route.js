// app/api/courses/route.js
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongoose";
import Course from "@/models/Course";
import User from "@/models/User";
import { verifyToken } from "@/lib/jwt";

// GET /api/courses - Fetch courses based on student's department
export async function GET(req) {
    // Get token from cookies
    const token = req.cookies.get("token")?.value;

    if (!token) {
        return NextResponse.json(
            { message: "Unauthorized - Please login" },
            { status: 401 }
        );
    }

    try {
        // Verify the token and get user payload
        const payload = verifyToken(token);

        await connectToDatabase();

        // Get the full user from database to access department
        const user = await User.findById(payload._id);

        if (!user) {
            return NextResponse.json(
                { message: "User not found" },
                { status: 404 }
            );
        }

        let courses;

        if (payload.role === "student") {
            // Students see courses for their department
            if (!user.department) {
                return NextResponse.json(
                    { message: "Student has no assigned department" },
                    { status: 400 }
                );
            }
            courses = await Course.find({ department: user.department }).lean();
        } else if (payload.role === "faculty") {
            // Faculty sees all courses in their department
            if (!user.department) {
                return NextResponse.json(
                    { message: "Faculty has no assigned department" },
                    { status: 400 }
                );
            }
            courses = await Course.find({ department: user.department }).lean();
        } else {
            return NextResponse.json(
                { message: "Invalid role" },
                { status: 403 }
            );
        }

        return NextResponse.json({ courses }, { status: 200 });

    } catch (error) {
        console.error("Error fetching courses:", error);
        return NextResponse.json(
            { message: "Invalid or expired token" },
            { status: 401 }
        );
    }
}
