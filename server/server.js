import express from "express";
import { connectDB } from "./db.js";
import authRoutes from "./routes/auth.js";
import messageRoutes from "./routes/message.js";
import facultyRoutes from "./routes/faculty.js";

const app = express();
app.use(express.json());

connectDB();

app.use("/api/auth", authRoutes);

app.use("/api/message", messageRoutes);

app.use("/api/faculty", facultyRoutes);



app.listen(3000, () => {
  console.log("Server running on 3000");
});
