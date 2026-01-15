import express from "express";
import { Message } from "../models/Message.js";

const router = express.Router();

router.post("/create", async (req, res) => {
  const { _id, section, message, createdBy } = req.body;

  try {
    // Step 1: check if faculty exists
    const faculty = await User.findById(createdBy);

    if (!faculty || faculty.role !== "faculty") {
      return res.status(403).json({ message: "Only faculty can send messages" });
    }

    // Step 2: check if faculty owns this section
    if (!faculty.sections.includes(section)) {
      return res
        .status(403)
        .json({ message: "Faculty not assigned to this section" });
    }

    // Step 3: create the announcement
    await Message.create({
      _id,
      section,
      message,
      createdBy,
      timestamp: Date.now()
    });

    return res.json({ message: "Announcement sent successfully" });
  } catch (err) {
    return res.status(500).json({ message: "Server Error" });
  }
});

// router.post("/create", async (req, res) => {
//   const { _id, section, message, createdBy, timestamp } = req.body;

//   try {
//     await Message.create({
//       _id,
//       section,
//       message,
//       createdBy,
//       timestamp
//     });

//     return res.json({ message: "Message created successfully" });
//   } catch (err) {
//     return res.status(500).json({ error: "Error creating message" });
//   }
// });

export default router;
