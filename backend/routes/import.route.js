import express from "express";
import bcrypt from "bcryptjs";
import multer from "multer";
import csv from "csvtojson";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { ensureBootstrapData } from "../lib/bootstrap.js";
import { getAdminOverview, getFacultyOverview } from "../lib/analytics-db.js";
import User from "../models/User.js";
import Student from "../models/Student.js";
import Faculty from "../models/Faculty.js";
import Academic from "../models/Academic.js";
import SubjectMark from "../models/SubjectMark.js";
import PSResult from "../models/PSResult.js";
import Activity from "../models/Activity.js";
import Intervention from "../models/Intervention.js";
import Announcement from "../models/Announcement.js";

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

function normalizeDept(value) {
  return String(value || "").trim().toUpperCase();
}

function normalizeRoll(value) {
  return String(value || "").trim().toUpperCase();
}

async function parseCsvRows(file) {
  if (!file?.buffer) {
    throw new Error("CSV file is required");
  }
  return csv().fromString(file.buffer.toString("utf8"));
}

async function buildRoster() {
  const [students, academics] = await Promise.all([
    Student.find().lean(),
    Academic.find().sort({ roll: 1, sem: 1 }).lean(),
  ]);

  return students
    .map((student) => {
      const latest = academics.filter((row) => row.roll === student.roll).at(-1);
      return {
        ...student,
        latestCgpa: latest?.cgpa || 0,
        latestSem: latest?.sem || null,
      };
    })
    .sort((a, b) => b.latestCgpa - a.latestCgpa || a.roll.localeCompare(b.roll));
}

router.get("/overview", requireAuth, requireRole("admin"), (req, res) => {
  Promise.resolve()
    .then(async () => {
      res.json({ ok: true, ...(await getAdminOverview()) });
    })
    .catch((error) => res.status(500).json({ ok: false, msg: error.message }));
});

router.get("/roster", requireAuth, requireRole("admin"), (req, res) => {
  Promise.resolve()
    .then(async () => {
      res.json({ ok: true, rows: await buildRoster() });
    })
    .catch((error) => res.status(500).json({ ok: false, msg: error.message }));
});

router.get("/students/list", requireAuth, requireRole("admin", "faculty"), (req, res) => {
  Promise.resolve()
    .then(async () => {
      const filter = req.user.role === "faculty" ? { dept: req.user.dept } : {};
      res.json({ ok: true, rows: await Student.find(filter).sort({ dept: 1, roll: 1 }).lean() });
    })
    .catch((error) => res.status(500).json({ ok: false, msg: error.message }));
});

router.get("/faculty/list", requireAuth, requireRole("admin"), (req, res) => {
  Promise.resolve()
    .then(async () => {
      res.json({ ok: true, rows: await Faculty.find().sort({ dept: 1, name: 1 }).lean() });
    })
    .catch((error) => res.status(500).json({ ok: false, msg: error.message }));
});

router.post("/students", requireAuth, requireRole("admin"), (req, res) => {
  Promise.resolve()
    .then(async () => {
      const {
        roll,
        name,
        dept,
        batch,
        email,
        password,
        phone = "",
        mentor = "",
        attendance = 0,
        targetCgpa = null,
        placementTrack = "",
        focusArea = "",
        creditsCompleted = 0,
      } = req.body || {};

      if (!roll || !name || !dept || !batch || !email || !password) {
        return res.status(400).json({ ok: false, msg: "roll, name, dept, batch, email and password are required" });
      }

      const rollKey = normalizeRoll(roll);
      const deptKey = normalizeDept(dept);
      const emailKey = String(email).trim().toLowerCase();

      if (await Student.findOne({ $or: [{ roll: rollKey }, { email: emailKey }] }).lean()) {
        return res.status(409).json({ ok: false, msg: "Student already exists" });
      }

      const passwordHash = await bcrypt.hash(String(password), 10);
      const student = await Student.create({
        roll: rollKey,
        name: String(name).trim(),
        dept: deptKey,
        batch: String(batch).trim(),
        email: emailKey,
        phone: String(phone).trim(),
        mentor: String(mentor).trim(),
        attendance: Number(attendance) || 0,
        targetCgpa: targetCgpa === null || targetCgpa === "" ? null : Number(targetCgpa),
        placementTrack: String(placementTrack).trim(),
        focusArea: String(focusArea).trim(),
        creditsCompleted: Number(creditsCompleted) || 0,
      });

      await User.create({
        name: student.name,
        email: emailKey,
        passwordHash,
        role: "student",
        roll: rollKey,
        dept: deptKey,
        phone: String(phone).trim(),
      });

      await Activity.create({
        roll: rollKey,
        title: "Student profile created",
        description: `Student record for ${student.name} was added from admin workspace.`,
        type: "SYSTEM",
      });

      res.json({ ok: true, student });
    })
    .catch((error) => res.status(500).json({ ok: false, msg: error.message }));
});

router.post("/faculty", requireAuth, requireRole("admin"), (req, res) => {
  Promise.resolve()
    .then(async () => {
      const { name, email, password, dept, designation = "Assistant Professor", phone = "", officeLocation = "" } = req.body || {};
      if (!name || !email || !password || !dept) {
        return res.status(400).json({ ok: false, msg: "name, email, password and dept are required" });
      }

      const emailKey = String(email).trim().toLowerCase();
      const deptKey = normalizeDept(dept);
      if (await User.findOne({ email: emailKey }).lean()) {
        return res.status(409).json({ ok: false, msg: "Faculty user already exists" });
      }

      const passwordHash = await bcrypt.hash(String(password), 10);
      const faculty = await Faculty.create({
        name: String(name).trim(),
        email: emailKey,
        dept: deptKey,
        designation: String(designation).trim(),
        phone: String(phone).trim(),
        officeLocation: String(officeLocation).trim(),
      });

      await User.create({
        name: faculty.name,
        email: emailKey,
        passwordHash,
        role: "faculty",
        dept: deptKey,
        phone: String(phone).trim(),
      });

      res.json({ ok: true, faculty });
    })
    .catch((error) => res.status(500).json({ ok: false, msg: error.message }));
});

router.post("/interventions", requireAuth, requireRole("admin", "faculty"), (req, res) => {
  Promise.resolve()
    .then(async () => {
      const { roll, title, note, status = "OPEN", actionType = "MENTORING" } = req.body || {};
      if (!roll || !title || !note) {
        return res.status(400).json({ ok: false, msg: "roll, title and note are required" });
      }

      const rollKey = normalizeRoll(roll);
      const student = await Student.findOne({ roll: rollKey }).lean();
      if (!student) {
        return res.status(404).json({ ok: false, msg: "Student not found" });
      }
      if (req.user.role === "faculty" && student.dept !== req.user.dept) {
        return res.status(403).json({ ok: false, msg: "You can only add interventions for your department" });
      }

      const intervention = await Intervention.create({
        roll: rollKey,
        owner: req.user.name || req.user.email,
        ownerRole: req.user.role,
        dept: student.dept,
        title: String(title).trim(),
        note: String(note).trim(),
        actionType: String(actionType).trim(),
        status,
      });

      await Activity.create({
        roll: rollKey,
        title: `Intervention created: ${intervention.title}`,
        description: intervention.note,
        type: "SYSTEM",
      });

      res.json({ ok: true, intervention });
    })
    .catch((error) => res.status(500).json({ ok: false, msg: error.message }));
});

router.post("/announcements", requireAuth, requireRole("admin"), (req, res) => {
  Promise.resolve()
    .then(async () => {
      const { title, message, audience = "ALL", priority = "MEDIUM" } = req.body || {};
      if (!title || !message) {
        return res.status(400).json({ ok: false, msg: "title and message are required" });
      }

      const announcement = await Announcement.create({
        title: String(title).trim(),
        message: String(message).trim(),
        audience,
        priority,
        date: new Date(),
      });

      res.json({ ok: true, announcement });
    })
    .catch((error) => res.status(500).json({ ok: false, msg: error.message }));
});

router.post("/bootstrap-dataset", requireAuth, requireRole("admin"), (req, res) => {
  Promise.resolve()
    .then(async () => {
      const out = await ensureBootstrapData();
      res.json({ ok: true, msg: out.seeded ? "MongoDB dataset ensured successfully" : "MongoDB already has required baseline data", studentCount: out.studentCount });
    })
    .catch((error) => res.status(500).json({ ok: false, msg: error.message }));
});

router.get("/faculty-overview", requireAuth, requireRole("faculty", "admin"), (req, res) => {
  Promise.resolve()
    .then(async () => {
      const dept = req.user.role === "faculty" ? req.user.dept : normalizeDept(req.query.dept || req.user.dept || "CSE");
      res.json({ ok: true, ...(await getFacultyOverview(dept)) });
    })
    .catch((error) => res.status(500).json({ ok: false, msg: error.message }));
});

router.post("/import/students", requireAuth, requireRole("admin"), upload.single("file"), (req, res) => {
  Promise.resolve()
    .then(async () => {
      const rows = await parseCsvRows(req.file);
      let created = 0;

      for (const row of rows) {
        const roll = normalizeRoll(row.roll);
        const dept = normalizeDept(row.dept);
        const email = String(row.email || `${roll.toLowerCase()}@smartacademic.local`).trim().toLowerCase();
        if (!roll || !row.name || !dept || !row.batch) continue;
        if (await Student.findOne({ roll }).lean()) continue;

        const password = String(row.password || "student123");
        await Student.create({
          roll,
          name: String(row.name).trim(),
          dept,
          batch: String(row.batch).trim(),
          email,
          phone: String(row.phone || "").trim(),
          mentor: String(row.mentor || "").trim(),
          attendance: Number(row.attendance) || 0,
          targetCgpa: row.targetCgpa ? Number(row.targetCgpa) : null,
          placementTrack: String(row.placementTrack || "").trim(),
          focusArea: String(row.focusArea || "").trim(),
          creditsCompleted: Number(row.creditsCompleted) || 0,
        });
        await User.create({
          name: String(row.name).trim(),
          email,
          passwordHash: await bcrypt.hash(password, 10),
          role: "student",
          roll,
          dept,
          phone: String(row.phone || "").trim(),
        });
        created += 1;
      }

      res.json({ ok: true, imported: created, collection: "students" });
    })
    .catch((error) => res.status(500).json({ ok: false, msg: error.message }));
});

router.post("/import/academics", requireAuth, requireRole("admin"), upload.single("file"), (req, res) => {
  Promise.resolve()
    .then(async () => {
      const rows = await parseCsvRows(req.file);
      const ops = rows
        .filter((row) => row.roll && row.sem)
        .map((row) => ({
          updateOne: {
            filter: { roll: normalizeRoll(row.roll), sem: Number(row.sem) },
            update: {
              $set: {
                roll: normalizeRoll(row.roll),
                sem: Number(row.sem),
                sgpa: row.sgpa === "" || row.sgpa === undefined ? null : Number(row.sgpa),
                cgpa: row.cgpa === "" || row.cgpa === undefined ? null : Number(row.cgpa),
                attendance: row.attendance === "" || row.attendance === undefined ? null : Number(row.attendance),
              },
            },
            upsert: true,
          },
        }));
      if (ops.length) await Academic.bulkWrite(ops);
      res.json({ ok: true, imported: ops.length, collection: "academics" });
    })
    .catch((error) => res.status(500).json({ ok: false, msg: error.message }));
});

router.post("/import/subjects", requireAuth, requireRole("admin"), upload.single("file"), (req, res) => {
  Promise.resolve()
    .then(async () => {
      const rows = await parseCsvRows(req.file);
      const ops = rows
        .filter((row) => row.roll && row.sem && row.subjectCode)
        .map((row) => ({
          updateOne: {
            filter: { roll: normalizeRoll(row.roll), sem: Number(row.sem), subjectCode: String(row.subjectCode).trim().toUpperCase() },
            update: {
              $set: {
                roll: normalizeRoll(row.roll),
                sem: Number(row.sem),
                subjectCode: String(row.subjectCode).trim().toUpperCase(),
                subjectName: String(row.subjectName || "").trim(),
                category: String(row.category || "THEORY").trim().toUpperCase(),
                credits: Number(row.credits) || 0,
                mark: Number(row.mark) || 0,
                gradePoint: row.gradePoint === "" || row.gradePoint === undefined ? Number((Number(row.mark || 0) / 10).toFixed(1)) : Number(row.gradePoint),
                status: String(row.status || "PASS").trim().toUpperCase(),
              },
            },
            upsert: true,
          },
        }));
      if (ops.length) await SubjectMark.bulkWrite(ops);
      res.json({ ok: true, imported: ops.length, collection: "subjectMarks" });
    })
    .catch((error) => res.status(500).json({ ok: false, msg: error.message }));
});

router.post("/import/ps", requireAuth, requireRole("admin"), upload.single("file"), (req, res) => {
  Promise.resolve()
    .then(async () => {
      const rows = await parseCsvRows(req.file);
      const ops = rows
        .filter((row) => row.roll && row.skill && row.level !== undefined)
        .map((row) => ({
          updateOne: {
            filter: { roll: normalizeRoll(row.roll), skill: String(row.skill).trim().toUpperCase(), level: Number(row.level) },
            update: {
              $set: {
                roll: normalizeRoll(row.roll),
                skill: String(row.skill).trim().toUpperCase(),
                level: Number(row.level),
                attempts: Number(row.attempts) || 0,
                points: Number(row.points) || 0,
                status: String(row.status || "PENDING").trim().toUpperCase(),
                date: row.date ? new Date(row.date) : new Date(),
              },
            },
            upsert: true,
          },
        }));
      if (ops.length) await PSResult.bulkWrite(ops);
      res.json({ ok: true, imported: ops.length, collection: "psResults" });
    })
    .catch((error) => res.status(500).json({ ok: false, msg: error.message }));
});

export default router;
