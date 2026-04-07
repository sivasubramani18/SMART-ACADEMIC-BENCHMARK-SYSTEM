import express from "express";
import { buildCgpaRanking, buildPsRanking, buildSgpaRanking } from "../lib/analytics-db.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

router.get("/cgpa", requireAuth, (req, res) => {
  Promise.resolve().then(async () => {
  const { dept, order = "top", limit = 10 } = req.query;
  const lim = Math.max(1, Math.min(Number(limit) || 10, 100));
  const rows = await buildCgpaRanking(dept ? String(dept).trim() : null);
  res.json({ ok: true, data: order === "bottom" ? rows.reverse().slice(0, lim) : rows.slice(0, lim) });
  }).catch((error) => res.status(500).json({ ok: false, msg: error.message }));
});

router.get("/sgpa", requireAuth, (req, res) => {
  Promise.resolve().then(async () => {
  const sem = Number(req.query.sem);
  if (!Number.isFinite(sem)) {
    return res.status(400).json({ ok: false, msg: "Valid semester is required" });
  }

  const { dept, order = "top", limit = 10 } = req.query;
  const lim = Math.max(1, Math.min(Number(limit) || 10, 100));
  const rows = await buildSgpaRanking(sem, dept ? String(dept).trim() : null);
  res.json({ ok: true, data: order === "bottom" ? rows.reverse().slice(0, lim) : rows.slice(0, lim) });
  }).catch((error) => res.status(500).json({ ok: false, msg: error.message }));
});

router.get("/ps", requireAuth, (req, res) => {
  Promise.resolve().then(async () => {
  const skill = String(req.query.skill || "").trim().toUpperCase();
  const level = req.query.level === undefined ? null : Number(req.query.level);
  if (!skill) {
    return res.status(400).json({ ok: false, msg: "Skill is required" });
  }
  if (req.query.level !== undefined && !Number.isFinite(level)) {
    return res.status(400).json({ ok: false, msg: "Invalid level" });
  }

  const { dept, order = "top", limit = 10 } = req.query;
  const lim = Math.max(1, Math.min(Number(limit) || 10, 100));
  const rows = await buildPsRanking(skill, level, dept ? String(dept).trim() : null);
  res.json({ ok: true, data: order === "bottom" ? rows.reverse().slice(0, lim) : rows.slice(0, lim) });
  }).catch((error) => res.status(500).json({ ok: false, msg: error.message }));
});

export default router;
