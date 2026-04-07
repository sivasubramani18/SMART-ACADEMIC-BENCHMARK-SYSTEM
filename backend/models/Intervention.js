import mongoose from "mongoose";

const interventionSchema = new mongoose.Schema(
  {
    roll: { type: String, required: true, index: true },
    owner: { type: String, required: true },
    ownerRole: { type: String, enum: ["admin", "faculty"], required: true },
    dept: { type: String, required: true, index: true },
    title: { type: String, required: true },
    note: { type: String, required: true },
    actionType: { type: String, default: "MENTORING" },
    status: { type: String, enum: ["OPEN", "IN_PROGRESS", "RESOLVED"], default: "OPEN", index: true },
  },
  { timestamps: true }
);

export default mongoose.model("Intervention", interventionSchema);
