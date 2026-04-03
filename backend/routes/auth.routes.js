import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import multer from "multer";
import csvtojson from "csvtojson";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });


router.post("/register", requireAuth, requireRole("admin"), async (req, res) => {
  try {
    const { name, email, password, role, roll, dept } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ ok: false, msg: "Missing fields" });
    }

    const exists = await User.findOne({ email: email.toLowerCase().trim() });
    if (exists) return res.status(409).json({ ok: false, msg: "Email already exists" });

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email: email.toLowerCase().trim(),
      passwordHash,
      role,
      roll: role === "student" ? (roll || null) : null,
      dept: dept || null,
    });

    res.json({ ok: true, id: user._id });
  } catch (err) {
    res.status(500).json({ ok: false, msg: "Server error", error: err.message });
  }
});


router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (!user) return res.status(401).json({ ok: false, msg: "Invalid credentials" });

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ ok: false, msg: "Invalid credentials" });

    const token = jwt.sign(
      { id: user._id, role: user.role, email: user.email, roll: user.roll, dept: user.dept },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
    );

    res.json({ ok: true, token, role: user.role, dept: user.dept });
  } catch (err) {
    res.status(500).json({ ok: false, msg: "Server error", error: err.message });
  }
});

router.post("/reset-admin", async (req, res) => {
  try {
    const { email, newPassword } = req.body;

    if (!email || !newPassword) {
      return res.status(400).json({ ok: false, msg: "email and newPassword required" });
    }

    const user = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (!user) return res.status(404).json({ ok: false, msg: "User not found" });

    if (user.role !== "admin") {
      return res.status(403).json({ ok: false, msg: "Not an admin user" });
    }

    user.passwordHash = await bcrypt.hash(newPassword, 10);
    await user.save();

    res.json({ ok: true, msg: "Admin password reset successfully" });
  } catch (err) {
    res.status(500).json({ ok: false, msg: "Server error", error: err.message });
  }
});
// ADMIN ONLY: Bulk create student users from students CSV
// POST /auth/bulk-students  (form-data: file=@students.csv)
// Creates:
// email: <roll_lower>@clg.com  (e.g., std001@clg.com)
// password: defaultPassword (default 123456)
// role: student
router.post(
  "/bulk-students",
  requireAuth,
  requireRole("admin"),
  upload.single("file"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ ok: false, msg: "Upload CSV using field name: file" });
      }

      const defaultPassword = String(req.query.defaultPassword || "123456");

      const rows = await csvtojson().fromString(req.file.buffer.toString("utf-8"));

      // Expect CSV columns: roll,name,dept,batch (same as your students import)
      const clean = rows
        .map((x) => ({
          roll: (x.roll ?? "").toString().trim(),
          name: (x.name ?? "").toString().trim(),
          dept: (x.dept ?? "").toString().trim(),
        }))
        .filter((r) => r.roll && r.name && r.dept);

      if (!clean.length) {
        return res.status(400).json({ ok: false, msg: "No valid rows found in CSV" });
      }

      // Build bulk ops
      const ops = [];
      for (const r of clean) {
        const email = `${r.roll.toLowerCase()}@clg.com`; // change domain if you want
        const passwordHash = await bcrypt.hash(defaultPassword, 10);

        ops.push({
          updateOne: {
            filter: { email },
            update: {
              $setOnInsert: {
                name: r.name,
                email,
                passwordHash,
                role: "student",
                roll: r.roll,
                dept: r.dept,
              },
            },
            upsert: true,
          },
        });
      }

      const result = await User.bulkWrite(ops, { ordered: false });

      res.json({
        ok: true,
        defaultPassword,
        totalRows: clean.length,
        insertedCount: result.upsertedCount || 0,
        matchedExisting: result.matchedCount || 0,
      });
    } catch (err) {
      res.status(500).json({ ok: false, msg: "Server error", error: err.message });
    }
  }
);
export default router;
