import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, index: true },
    passwordHash: { type: String, required: true },
    role: { type: String, required: true, enum: ["admin", "faculty", "student"], index: true },
    roll: { type: String, default: null }, // only student
    dept: { type: String, default: null },
    phone: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
