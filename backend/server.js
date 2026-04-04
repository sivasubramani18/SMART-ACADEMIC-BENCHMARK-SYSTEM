import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import authRoutes from "./routes/auth.routes.js";
import rankingRoutes from "./routes/ranking.routes.js";
import studentRoutes from "./routes/student.routes.js";
import adminRoutes from "./routes/import.route.js";
import { getStoreFilePath, readStore, seedStore } from "./lib/store.js";

dotenv.config();

const app = express();
const port = Number(process.env.PORT || 5000);

try {
  readStore();
} catch {
  seedStore();
}

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.json({ ok: true, name: "Smart Academic Benchmark System API", dataFile: getStoreFilePath() });
});

app.get("/health", (req, res) => {
  const store = readStore();
  res.json({ ok: true, students: store.students.length, academics: store.academics.length, psResults: store.psResults.length });
});

app.use("/auth", authRoutes);
app.use("/rankings", rankingRoutes);
app.use("/students", studentRoutes);
app.use("/admin", adminRoutes);

app.listen(port, () => {
  console.log(`Smart Academic Benchmark System API running on http://localhost:${port}`);
});
