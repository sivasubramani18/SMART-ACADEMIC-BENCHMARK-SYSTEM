import express from "express";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import { signToken } from "../middleware/auth.js";

const router = express.Router();

router.get("/demo-accounts", async (req, res) => {
  const [admin, faculty, student] = await Promise.all([
    User.findOne({ role: "admin" }).lean(),
    User.findOne({ role: "faculty" }).lean(),
    User.findOne({ role: "student" }).lean(),
  ]);
  res.json({
    ok: true,
    accounts: [
      admin ? { role: "Admin", email: admin.email, password: "admin123", description: "Institution administration workspace" } : null,
      faculty ? { role: "Faculty", email: faculty.email, password: "faculty123", description: "Department mentoring workspace" } : null,
      student ? { role: "Student", email: student.email, password: "student123", description: "Student academic benchmark workspace" } : null,
    ].filter(Boolean),
  });
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: String(email || "").trim().toLowerCase() }).lean();

    if (!user) {
      return res.status(401).json({ ok: false, msg: "Invalid credentials" });
    }

    const matches = await bcrypt.compare(String(password || ""), user.passwordHash);
    if (!matches) {
      return res.status(401).json({ ok: false, msg: "Invalid credentials" });
    }

    const token = signToken({ id: user.id, email: user.email, role: user.role, roll: user.roll, dept: user.dept, name: user.name });
    res.json({ ok: true, token, role: user.role, dept: user.dept, user: { name: user.name, email: user.email, roll: user.roll, dept: user.dept, phone: user.phone || "" } });
  } catch (error) {
    res.status(500).json({ ok: false, msg: "Unable to sign in", error: error.message });
  }
});

export default router;
