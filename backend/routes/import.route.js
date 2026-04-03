import express from "express";
import multer from "multer";
import csvtojson from "csvtojson";
import Student from "../models/Student.js";
import Academic from "../models/Academic.js";
import PSResult from "../models/PSResult.js";
import Activity from "../models/Activity.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

// helper: upsert many rows
async function bulkUpsert(Model, rows, keyFields) {
  const ops = rows.map((r) => ({
    updateOne: {
      filter: keyFields.reduce((acc, k) => ((acc[k] = r[k]), acc), {}),
      update: { $set: r },
      upsert: true,
    },
  }));
  return ops.length ? Model.bulkWrite(ops, { ordered: false }) : null;
}

// POST /import/students  (admin only)
router.post(
  "/students",
  requireAuth,
  requireRole("admin"),
  upload.single("file"),
  async (req, res) => {
    if (!req.file)
      return res
        .status(400)
        .json({ ok: false, msg: "Upload CSV using field name: file" });

    const rows = await csvtojson().fromString(req.file.buffer.toString("utf-8"));
    const clean = rows.map((x) => ({
      roll: String(x.roll).trim(),
      name: String(x.name).trim(),
      dept: String(x.dept).trim(),
      batch: String(x.batch).trim(),
    }));

    const result = await bulkUpsert(Student, clean, ["roll"]);
    
    const activityOps = clean.map(x => ({
      insertOne: {
        document: {
          roll: x.roll,
          title: "Account Created",
          description: "Welcome to the Smart Academic Benchmark System.",
          type: "SYSTEM"
        }
      }
    }));
    await Activity.bulkWrite(activityOps, { ordered: false }).catch(() => {});

    res.json({ ok: true, count: clean.length, result });
  }
);

// POST /import/academics  (admin only)
router.post(
  "/academics",
  requireAuth,
  requireRole("admin"),
  upload.single("file"),
  async (req, res) => {
    if (!req.file)
      return res
        .status(400)
        .json({ ok: false, msg: "Upload CSV using field name: file" });

    const rows = await csvtojson().fromString(req.file.buffer.toString("utf-8"));
    const clean = rows.map((x) => ({
      roll: String(x.roll).trim(),
      sem: Number(x.sem),
      sgpa: x.sgpa === "" ? null : Number(x.sgpa),
      cgpa: x.cgpa === "" ? null : Number(x.cgpa),
    }));

    const result = await bulkUpsert(Academic, clean, ["roll", "sem"]);

    const activityOps = clean.map(x => ({
      insertOne: {
        document: {
          roll: x.roll,
          title: `Semester ${x.sem} Results Inserted`,
          description: `SGPA: ${x.sgpa}, CGPA: ${x.cgpa}`,
          type: "ACADEMIC"
        }
      }
    }));
    await Activity.bulkWrite(activityOps, { ordered: false }).catch(() => {});

    res.json({ ok: true, count: clean.length, result });
  }
);

// POST /import/ps  (admin only)
router.post(
  "/ps",
  requireAuth,
  requireRole("admin"),
  upload.single("file"),
  async (req, res) => {
    if (!req.file)
      return res
        .status(400)
        .json({ ok: false, msg: "Upload CSV using field name: file" });

    const rows = await csvtojson().fromString(req.file.buffer.toString("utf-8"));
    const clean = rows.map((x) => ({
      roll: String(x.roll).trim(),
      skill: String(x.skill).trim().toUpperCase(),
      level: Number(x.level),
      attempts: Number(x.attempts || 0),
      points: Number(x.points || 0),
      status: String(x.status || "PENDING").trim().toUpperCase(),
      date: x.date ? new Date(x.date) : new Date(),
    }));

    const result = await bulkUpsert(PSResult, clean, ["roll", "skill", "level"]);

    const activityOps = clean.map(x => ({
      insertOne: {
        document: {
          roll: x.roll,
          title: `PS ${x.skill} L${x.level} Update`,
          description: `Status: ${x.status}, Points: ${x.points}`,
          type: "PS"
        }
      }
    }));
    await Activity.bulkWrite(activityOps, { ordered: false }).catch(() => {});

    res.json({ ok: true, count: clean.length, result });
  }
);

export default router;
