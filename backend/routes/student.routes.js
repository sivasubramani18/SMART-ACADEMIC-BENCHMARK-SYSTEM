import express from "express";
import { requireAuth } from "../middleware/auth.js";
import Student from "../models/Student.js";
import Activity from "../models/Activity.js";
import { getCgpaBenchmark, getPsBenchmark, getSgpaBenchmark, getStudentDashboard } from "../lib/analytics-db.js";

const router = express.Router();

router.get("/me", requireAuth, (req, res) => {
  Promise.resolve().then(async () => {
    const dashboard = await getStudentDashboard(req.user?.roll);
    if (!dashboard) {
      return res.status(404).json({ ok: false, msg: "Student not found" });
    }
    res.json({
      ok: true,
      student: dashboard.student,
      summary: dashboard.summary,
      academics: dashboard.academics,
      subjects: dashboard.subjects,
      ps: dashboard.ps,
      activities: dashboard.activities,
      recommendations: dashboard.recommendations,
    });
  }).catch((error) => res.status(500).json({ ok: false, msg: error.message }));
});

router.get("/subjects", requireAuth, (req, res) => {
  Promise.resolve().then(async () => {
    const dashboard = await getStudentDashboard(req.user?.roll);
    if (!dashboard) {
      return res.status(404).json({ ok: false, msg: "Student not found" });
    }
    res.json({ ok: true, student: dashboard.student, analytics: dashboard.subjectAnalytics, rows: dashboard.subjects });
  }).catch((error) => res.status(500).json({ ok: false, msg: error.message }));
});

router.get("/support", requireAuth, (req, res) => {
  Promise.resolve().then(async () => {
    const dashboard = await getStudentDashboard(req.user?.roll);
    if (!dashboard) {
      return res.status(404).json({ ok: false, msg: "Student not found" });
    }
    res.json({
      ok: true,
      student: dashboard.student,
      announcements: dashboard.announcements,
      interventions: dashboard.interventions,
      recommendations: dashboard.recommendations,
      activities: dashboard.activities,
    });
  }).catch((error) => res.status(500).json({ ok: false, msg: error.message }));
});

router.put("/me/target", requireAuth, (req, res) => {
  Promise.resolve().then(async () => {
    const roll = req.user?.roll;
    const targetCgpa = Number(req.body?.targetCgpa);
    if (!Number.isFinite(targetCgpa) || targetCgpa < 0 || targetCgpa > 10) {
      return res.status(400).json({ ok: false, msg: "Target CGPA should be between 0 and 10" });
    }
    const student = await Student.findOneAndUpdate({ roll }, { targetCgpa }, { new: true }).lean();
    await Activity.create({ roll, title: "Goal target updated", description: `Target CGPA changed to ${targetCgpa}.`, type: "SYSTEM" });
    res.json({ ok: true, student, msg: "Target CGPA updated" });
  }).catch((error) => res.status(500).json({ ok: false, msg: error.message }));
});

router.get("/benchmark", requireAuth, (req, res) => {
  Promise.resolve().then(async () => {
    const payload = await getCgpaBenchmark(req.user.roll);
    if (!payload) return res.status(404).json({ ok: false, msg: "Student not found" });
    res.json(payload);
  }).catch((error) => res.status(500).json({ ok: false, msg: error.message }));
});

router.get("/benchmark/sgpa", requireAuth, (req, res) => {
  Promise.resolve().then(async () => {
    const sem = Number(req.query.sem);
    if (!Number.isFinite(sem)) {
      return res.status(400).json({ ok: false, msg: "Valid semester is required" });
    }
    const payload = await getSgpaBenchmark(req.user.roll, sem);
    if (!payload) return res.status(404).json({ ok: false, msg: "Student not found" });
    res.json(payload);
  }).catch((error) => res.status(500).json({ ok: false, msg: error.message }));
});

router.get("/benchmark/ps", requireAuth, (req, res) => {
  Promise.resolve().then(async () => {
    const skill = String(req.query.skill || "").trim().toUpperCase();
    const level = Number(req.query.level);
    if (!skill || !Number.isFinite(level)) {
      return res.status(400).json({ ok: false, msg: "Skill and level are required" });
    }
    const payload = await getPsBenchmark(req.user.roll, skill, level);
    if (!payload) return res.status(404).json({ ok: false, msg: "Student not found" });
    res.json(payload);
  }).catch((error) => res.status(500).json({ ok: false, msg: error.message }));
});

export default router;
