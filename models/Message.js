// models/Message.js
import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  section: { type: String, required: true },
  subject: { type: String, required: true }, // Course ID, e.g., "23CST-302"
  message: { type: String, required: true },
  createdBy: { type: String, required: true },
  timestamp: { type: Date, default: Date.now }
});

export default mongoose.models.Message || mongoose.model("Message", messageSchema);
