// models/Course.js
import mongoose from "mongoose";

const courseSchema = new mongoose.Schema({
    _id: { type: String, required: true }, // Course code, e.g., "23CST-302"
    name: { type: String, required: true }, // e.g., "Computer Networks"
    type: {
        type: String,
        enum: ["Theory", "Practical", "Theory/Practical"],
        required: true
    },
    department: { type: String, default: null }, // e.g., "CSE", "ECE", "ME"
    section: { type: String, default: null }, // e.g., "23BCS_KRG-3_B"
    facultyId: { type: String, default: null }, // Assigned faculty ID
    facultyName: { type: String, default: "Not Assigned" } // Faculty display name
});

// Prevent model overwrite in dev
export default mongoose.models.Course || mongoose.model("Course", courseSchema);
