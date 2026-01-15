import mongoose from "mongoose";

export async function connectDB() {
  try {
    await mongoose.connect("mongodb://127.0.0.1:27017/college_portal");
    console.log("MongoDB Connected ✨");
  } catch (err) {
    console.error("Database connection failed:", err);
  }
}
