import express from "express";
import { Message } from "../models/Message.js";
import { User } from "../models/User.js";

const router = express.Router();

// Get messages for a student's section
router.get("/student/:id", async (req, res) => {
  const studentId = req.params.id;

  try {
    // Step 1: Find the student
    const student = await User.findById(studentId);

    if (!student || student.role !== "student") {
      return res.status(404).json({ message: "Student not found" });
    }

    // Step 2: Extract their section
    const section = student.section;

    // Step 3: Find all messages for that section
    const messages = await Message.find({ section }).sort({ timestamp: -1 });

    // Step 4: Send the messages
    return res.json({
      section,
      messages
    });

  } catch (err) {
    return res.status(500).json({ message: "Server error" });
  }
});

export default router;
