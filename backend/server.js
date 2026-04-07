import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import authRoutes from "./routes/auth.routes.js";
import rankingRoutes from "./routes/ranking.routes.js";
import studentRoutes from "./routes/student.routes.js";
import adminRoutes from "./routes/import.route.js";
import { connectDb } from "./lib/db.js";
import { ensureBootstrapData } from "./lib/bootstrap.js";

dotenv.config();

const app = express();
const port = Number(process.env.PORT || 5000);
const allowedOrigins = (process.env.CORS_ORIGIN || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("CORS not allowed"));
    },
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.json({ ok: true, name: "Smart Academic Benchmark System API", storage: "mongodb" });
});

app.get("/health", (req, res) => {
  res.json({ ok: true, storage: "mongodb", ready: true });
});

app.use("/auth", authRoutes);
app.use("/rankings", rankingRoutes);
app.use("/students", studentRoutes);
app.use("/admin", adminRoutes);

async function start() {
  await connectDb();
  await ensureBootstrapData();
  app.listen(port, () => {
    console.log(`Smart Academic Benchmark System API running on http://localhost:${port}`);
  });
}

start().catch((error) => {
  console.error("Unable to start server", error);
  process.exit(1);
});
