import mongoose from "mongoose";

const psSchema = new mongoose.Schema(
  {
    roll: { type: String, required: true, index: true },
    skill: { type: String, required: true, index: true },
    level: { type: Number, required: true, index: true },
    attempts: { type: Number, default: 0 },
    points: { type: Number, default: 0 },
    status: { type: String, enum: ["PASS", "FAIL", "PENDING"], default: "PENDING" },
    date: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

psSchema.index({ roll: 1, skill: 1, level: 1 }, { unique: true });

export default mongoose.model("PSResult", psSchema);
