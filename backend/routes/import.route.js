import express from "express";
import bcrypt from "bcryptjs";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { seedStore, readStore, updateStore } from "../lib/store.js";
import { getAdminOverview, getFacultyOverview, getLatestAcademic } from "../lib/analytics.js";

const router = express.Router();

router.get("/overview", requireAuth, requireRole("admin"), (req, res) => {
  res.json({ ok: true, ...getAdminOverview(readStore()) });
});

router.get("/roster", requireAuth, requireRole("admin"), (req, res) => {
  const store = readStore();
  const rows = store.students.map((student) => ({
    ...student,
    latestCgpa: getLatestAcademic(store, student.roll)?.cgpa || 0,
  })).sort((a, b) => b.latestCgpa - a.latestCgpa);
  res.json({ ok: true, rows });
});

router.post("/students", requireAuth, requireRole("admin"), (req, res) => {
  const { roll, name, dept, batch, mentor, attendance = 85, targetCgpa = 8, placementTrack = "Industry Ready", focusArea = "Core Skills" } = req.body || {};
  if (!roll || !name || !dept || !batch) {
    return res.status(400).json({ ok: false, msg: "roll, name, dept and batch are required" });
  }

  const rollKey = String(roll).trim().toUpperCase();
  const email = `${rollKey.toLowerCase()}@smartacademic.local`;

  const store = updateStore((draft) => {
    if (draft.students.some((student) => student.roll === rollKey)) {
      throw new Error("Student already exists");
    }

    draft.students.push({
      roll: rollKey,
      name: String(name).trim(),
      dept: String(dept).trim().toUpperCase(),
      batch: String(batch).trim(),
      mentor: String(mentor || "Faculty Mentor").trim(),
      targetCgpa: Number(targetCgpa),
      attendance: Number(attendance),
      placementTrack: String(placementTrack).trim(),
      focusArea: String(focusArea).trim(),
      creditsCompleted: 0,
    });

    draft.users.push({
      id: `user-${rollKey}`,
      name: String(name).trim(),
      email,
      passwordHash: bcrypt.hashSync("student123", 10),
      role: "student",
      dept: String(dept).trim().toUpperCase(),
      roll: rollKey,
    });

    draft.activities.unshift({
      id: `act-${rollKey}-${Date.now()}`,
      roll: rollKey,
      title: "Student profile created",
      description: "Added from the admin data lab.",
      type: "SYSTEM",
      createdAt: new Date().toISOString(),
    });

    return draft;
  });

  res.json({ ok: true, student: store.students.find((student) => student.roll === rollKey), credentials: { email, password: "student123" } });
});

router.post("/reset-demo-data", requireAuth, requireRole("admin"), (req, res) => {
  const seeded = seedStore();
  res.json({ ok: true, msg: "Demo dataset restored successfully", studentCount: seeded.students.length });
});

router.get("/faculty-overview", requireAuth, requireRole("faculty", "admin"), (req, res) => {
  const dept = req.user.role === "faculty" ? req.user.dept : String(req.query.dept || req.user.dept || "CSE").toUpperCase();
  res.json({ ok: true, ...getFacultyOverview(readStore(), dept) });
});

export default router;
