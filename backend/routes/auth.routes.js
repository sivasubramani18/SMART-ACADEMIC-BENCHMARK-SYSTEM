import express from "express";
import bcrypt from "bcryptjs";
import { readStore } from "../lib/store.js";
import { getDemoAccounts } from "../data/seedData.js";
import { signToken } from "../middleware/auth.js";

const router = express.Router();

router.get("/demo-accounts", (req, res) => {
  res.json({ ok: true, accounts: getDemoAccounts() });
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const store = readStore();
    const user = store.users.find((entry) => entry.email === String(email || "").trim().toLowerCase());

    if (!user) {
      return res.status(401).json({ ok: false, msg: "Invalid credentials" });
    }

    const matches = await bcrypt.compare(String(password || ""), user.passwordHash);
    if (!matches) {
      return res.status(401).json({ ok: false, msg: "Invalid credentials" });
    }

    const token = signToken({ id: user.id, email: user.email, role: user.role, roll: user.roll, dept: user.dept, name: user.name });
    res.json({ ok: true, token, role: user.role, dept: user.dept, user: { name: user.name, email: user.email, roll: user.roll, dept: user.dept } });
  } catch (error) {
    res.status(500).json({ ok: false, msg: "Unable to sign in", error: error.message });
  }
});

export default router;
