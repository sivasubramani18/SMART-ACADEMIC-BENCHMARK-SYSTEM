import express from "express";
import { buildCgpaRanking, buildPsRanking, buildSgpaRanking } from "../lib/analytics.js";
import { readStore } from "../lib/store.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

router.get("/cgpa", requireAuth, (req, res) => {
  const { dept, order = "top", limit = 10 } = req.query;
  const lim = Math.max(1, Math.min(Number(limit) || 10, 100));
  const rows = buildCgpaRanking(readStore(), dept ? String(dept).trim() : null);
  res.json({ ok: true, data: order === "bottom" ? rows.reverse().slice(0, lim) : rows.slice(0, lim) });
});

router.get("/sgpa", requireAuth, (req, res) => {
  const sem = Number(req.query.sem);
  if (!Number.isFinite(sem)) {
    return res.status(400).json({ ok: false, msg: "Valid semester is required" });
  }

  const { dept, order = "top", limit = 10 } = req.query;
  const lim = Math.max(1, Math.min(Number(limit) || 10, 100));
  const rows = buildSgpaRanking(readStore(), sem, dept ? String(dept).trim() : null);
  res.json({ ok: true, data: order === "bottom" ? rows.reverse().slice(0, lim) : rows.slice(0, lim) });
});

router.get("/ps", requireAuth, (req, res) => {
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
  const rows = buildPsRanking(readStore(), skill, level, dept ? String(dept).trim() : null);
  res.json({ ok: true, data: order === "bottom" ? rows.reverse().slice(0, lim) : rows.slice(0, lim) });
});

export default router;
