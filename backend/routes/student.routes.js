import express from "express";
import { requireAuth } from "../middleware/auth.js";
import {
  getActivities,
  getBenchmarkPayload,
  getPsBenchmarkPayload,
  getPsRows,
  getStudentByRoll,
  getStudentRecommendations,
  getStudentSummary,
  getAcademicRows,
  getSgpaBenchmarkPayload,
  getSubjectAnalytics,
  getSubjectRows,
} from "../lib/analytics.js";
import { readStore, updateStore } from "../lib/store.js";

const router = express.Router();

router.get("/me", requireAuth, (req, res) => {
  const roll = req.user?.roll;
  const store = readStore();
  const student = getStudentByRoll(store, roll);

  if (!student) {
    return res.status(404).json({ ok: false, msg: "Student not found" });
  }

  res.json({
    ok: true,
    student,
    summary: getStudentSummary(store, roll),
    academics: getAcademicRows(store, roll),
    subjects: getSubjectRows(store, roll),
    ps: getPsRows(store, roll),
    activities: getActivities(store, roll),
    recommendations: getStudentRecommendations(store, roll),
  });
});

router.get("/subjects", requireAuth, (req, res) => {
  const roll = req.user?.roll;
  const store = readStore();
  const student = getStudentByRoll(store, roll);
  if (!student) {
    return res.status(404).json({ ok: false, msg: "Student not found" });
  }
  res.json({ ok: true, student, analytics: getSubjectAnalytics(store, roll), rows: getSubjectRows(store, roll) });
});

router.get("/support", requireAuth, (req, res) => {
  const roll = req.user?.roll;
  const store = readStore();
  const student = getStudentByRoll(store, roll);

  if (!student) {
    return res.status(404).json({ ok: false, msg: "Student not found" });
  }

  const interventions = store.interventions.filter((item) => item.roll === roll);
  const announcements = store.announcements.filter((item) => item.audience === "ALL" || item.audience === "STUDENT");

  res.json({ ok: true, student, announcements, interventions, recommendations: getStudentRecommendations(store, roll), activities: getActivities(store, roll, 20) });
});

router.put("/me/target", requireAuth, (req, res) => {
  const roll = req.user?.roll;
  const targetCgpa = Number(req.body?.targetCgpa);

  if (!Number.isFinite(targetCgpa) || targetCgpa < 0 || targetCgpa > 10) {
    return res.status(400).json({ ok: false, msg: "Target CGPA should be between 0 and 10" });
  }

  const nextStore = updateStore((store) => {
    store.students = store.students.map((student) => student.roll === roll ? { ...student, targetCgpa } : student);
    store.activities.unshift({ id: `act-${roll}-${Date.now()}`, roll, title: "Goal target updated", description: `Target CGPA changed to ${targetCgpa}.`, type: "SYSTEM", createdAt: new Date().toISOString() });
    return store;
  });

  res.json({ ok: true, student: getStudentByRoll(nextStore, roll), msg: "Target CGPA updated" });
});

router.get("/benchmark", requireAuth, (req, res) => {
  res.json(getBenchmarkPayload(readStore(), req.user.roll));
});

router.get("/benchmark/sgpa", requireAuth, (req, res) => {
  const sem = Number(req.query.sem);
  if (!Number.isFinite(sem)) {
    return res.status(400).json({ ok: false, msg: "Valid semester is required" });
  }
  res.json(getSgpaBenchmarkPayload(readStore(), req.user.roll, sem));
});

router.get("/benchmark/ps", requireAuth, (req, res) => {
  const skill = String(req.query.skill || "").trim().toUpperCase();
  const level = Number(req.query.level);
  if (!skill || !Number.isFinite(level)) {
    return res.status(400).json({ ok: false, msg: "Skill and level are required" });
  }
  res.json(getPsBenchmarkPayload(readStore(), req.user.roll, skill, level));
});

export default router;
