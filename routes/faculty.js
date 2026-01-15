import express from "express";
import { User } from "../models/User.js";

const router = express.Router();

// get sections assigned to faculty
router.get("/sections/:id", async (req, res) => {
  const facultyId = req.params.id;

  try {
    const faculty = await User.findById(facultyId);

    if (!faculty || faculty.role !== "faculty") {
      return res.status(404).json({ message: "Faculty not found" });
    }

    return res.json({
      faculty: faculty.name,
      sections: faculty.sections
    });

  } catch (err) {
    return res.status(500).json({ message: "Server Error" });
  }
});

export default router;
