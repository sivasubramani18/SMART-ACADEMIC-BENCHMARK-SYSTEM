import mongoose from "mongoose";

const studentSchema = new mongoose.Schema(
  {
    roll: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    dept: { type: String, required: true, index: true },
    batch: { type: String, required: true, index: true },
    email: { type: String, required: true, unique: true, index: true },
    phone: { type: String, default: "" },
    mentor: { type: String, default: "" },
    attendance: { type: Number, default: 0 },
    targetCgpa: { type: Number, default: null },
    placementTrack: { type: String, default: "" },
    focusArea: { type: String, default: "" },
    creditsCompleted: { type: Number, default: 0 },
  },
  { timestamps: true }
);


export default mongoose.model("Student", studentSchema);
























