import express from "express";
import { User } from "../models/User.js";

const router = express.Router();

router.post("/login", async (req, res) => {
  const { _id, password } = req.body;

  try {
    const user = await User.findOne({ _id: _id, password: password });

    if (!user) {
      return res.status(401).json({ message: "Invalid ID or Password" });
    }

    return res.json({
      message: "Login Successful",
      user: {
        _id: user._id,
        name: user.name,
        role: user.role
      }
    });

  } catch (err) {
    return res.status(500).json({ message: "Server Error" });
  }
});

export default router;
