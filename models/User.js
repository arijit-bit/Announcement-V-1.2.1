// models/User.js
import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  name: { type: String, required: true },
  password: { type: String, required: true }, // ideally hashed
  role: { type: String, enum: ["student", "faculty"], required: true },
  courses: { type: [String], default: [] },
  sections: { type: [String], default: [] },
  section: { type: String, default: null }, // student's section
  department: { type: String, default: null } // e.g., "CSE", "ECE", "ME"
});

// Prevent model overwrite in dev
export default mongoose.models.User || mongoose.model("User", userSchema);
