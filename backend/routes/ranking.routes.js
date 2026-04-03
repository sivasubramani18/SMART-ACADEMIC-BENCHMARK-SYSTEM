// backend/routes/ranking.routes.js
import express from "express";
import Student from "../models/Student.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

/**
 * GET /rankings/cgpa?dept=CSE&order=top&limit=10
 * Picks ONLY the latest semester record per student (highest sem),
 * then sorts by cgpa.
 */
router.get("/cgpa", requireAuth, async (req, res) => {
  try {
    const { dept, order = "top", limit = 10 } = req.query;

    const sortDir = order === "bottom" ? 1 : -1;
    const lim = Math.max(1, Math.min(Number(limit) || 10, 200)); // safety cap

    const data = await Student.aggregate([
      ...(dept ? [{ $match: { dept: String(dept).trim() } }] : []),

      // lookup latest academic record (max sem) for each student
      {
        $lookup: {
          from: "academics",
          let: { r: "$roll" },
          pipeline: [
            { $match: { $expr: { $eq: ["$roll", "$$r"] } } },
            { $sort: { sem: -1 } },
            { $limit: 1 },
          ],
          as: "acad",
        },
      },

      // remove students with no academic record
      { $unwind: "$acad" },

      // ignore null cgpa (optional but recommended)
      { $match: { "acad.cgpa": { $ne: null } } },

      // ranking
      { $sort: { "acad.cgpa": sortDir, "acad.sem": -1, roll: 1 } },
      { $limit: lim },

      // output shape
      {
        $project: {
          _id: 0,
          roll: 1,
          name: 1,
          dept: 1,
          sem: "$acad.sem",
          cgpa: "$acad.cgpa",
        },
      },
    ]);

    res.json({ ok: true, data });
  } catch (err) {
    res.status(500).json({ ok: false, msg: "Server error", error: err.message });
  }
});

/**
 * GET /rankings/sgpa?sem=4&dept=CSE&order=top&limit=10
 * Ranks SGPA for a specific semester.
 */
router.get("/sgpa", requireAuth, async (req, res) => {
  try {
    const { sem, dept, order = "top", limit = 10 } = req.query;

    if (sem === undefined) {
      return res.status(400).json({ ok: false, msg: "sem is required" });
    }

    const semNum = Number(sem);
    if (!Number.isFinite(semNum)) {
      return res.status(400).json({ ok: false, msg: "Invalid sem" });
    }

    const sortDir = order === "bottom" ? 1 : -1;
    const lim = Math.max(1, Math.min(Number(limit) || 10, 200));

    const data = await Student.aggregate([
      ...(dept ? [{ $match: { dept: String(dept).trim() } }] : []),

      {
        $lookup: {
          from: "academics",
          let: { r: "$roll" },
          pipeline: [
            { $match: { $expr: { $eq: ["$roll", "$$r"] } } },
            { $match: { sem: semNum } },
            { $limit: 1 }, // unique roll+sem anyway, but safe
          ],
          as: "acad",
        },
      },

      { $unwind: "$acad" },

      { $match: { "acad.sgpa": { $ne: null } } },

      { $sort: { "acad.sgpa": sortDir, roll: 1 } },
      { $limit: lim },

      {
        $project: {
          _id: 0,
          roll: 1,
          name: 1,
          dept: 1,
          sem: "$acad.sem",
          sgpa: "$acad.sgpa",
        },
      },
    ]);

    res.json({ ok: true, data });
  } catch (err) {
    res.status(500).json({ ok: false, msg: "Server error", error: err.message });
  }
});

/**
 * GET /rankings/ps?skill=C&level=2&dept=CSE&order=top&limit=10
 * Ranks coding / problem solving points.
 *
 * NOTE: This assumes you store `skill` in uppercase in DB.
 * If not, either uppercase while importing OR use regex match.
 */
router.get("/ps", requireAuth, async (req, res) => {
  try {
    const { skill, level, dept, order = "top", limit = 10 } = req.query;

    const sortDir = order === "bottom" ? 1 : -1;
    const lim = Math.max(1, Math.min(Number(limit) || 10, 200));

    const skillNorm = skill ? String(skill).trim().toUpperCase() : null;

    let levelNum = null;
    if (level !== undefined) {
      levelNum = Number(level);
      if (!Number.isFinite(levelNum)) {
        return res.status(400).json({ ok: false, msg: "Invalid level" });
      }
    }

    const data = await Student.aggregate([
      ...(dept ? [{ $match: { dept: String(dept).trim() } }] : []),

      {
        $lookup: {
          from: "psresults",
          let: { r: "$roll" },
          pipeline: [
            { $match: { $expr: { $eq: ["$roll", "$$r"] } } },
            ...(skillNorm ? [{ $match: { skill: skillNorm } }] : []),
            ...(levelNum !== null ? [{ $match: { level: levelNum } }] : []),
            { $limit: 1 }, // unique roll+skill+level anyway, but safe
          ],
          as: "ps",
        },
      },

      { $unwind: "$ps" },

      { $match: { "ps.points": { $ne: null } } },

      { $sort: { "ps.points": sortDir, "ps.attempts": 1, roll: 1 } },
      { $limit: lim },

      {
        $project: {
          _id: 0,
          roll: 1,
          name: 1,
          dept: 1,
          skill: "$ps.skill",
          level: "$ps.level",
          points: "$ps.points",
          attempts: "$ps.attempts",
          status: "$ps.status",
        },
      },
    ]);

    res.json({ ok: true, data });
  } catch (err) {
    res.status(500).json({ ok: false, msg: "Server error", error: err.message });
  }
});

export default router;
