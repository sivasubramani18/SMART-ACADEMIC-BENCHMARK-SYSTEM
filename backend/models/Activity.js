import mongoose from "mongoose";

const activitySchema = new mongoose.Schema(
  {
    roll: { type: String, required: true, index: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    type: { type: String, enum: ["ACADEMIC", "PS", "SYSTEM"], default: "SYSTEM" },
  },
  { timestamps: true }
);

export default mongoose.model("Activity", activitySchema);
