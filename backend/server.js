import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import dotenv from "dotenv";
import authRoutes from "./routes/auth.routes.js";
import importRoutes from "./routes/import.route.js";
import rankingRoutes from "./routes/ranking.routes.js";
import studentRoutes from "./routes/student.routes.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));



// ✅ ROUTES
app.use("/auth", authRoutes);
app.use("/import", importRoutes);
app.use("/rankings", rankingRoutes);
app.use("/students", studentRoutes);
app.get("/", (req, res) => res.send("Backend is running ✅"));

// ✅ MONGODB CONNECT
mongoose
  .connect(process.env.MONGO_URL)
  .then(() => console.log("MongoDB connected ✅"))
  .catch((err) => console.log("MongoDB error ❌", err.message));

app.listen(5000, () => console.log("Server running on port 5000 🚀"));
