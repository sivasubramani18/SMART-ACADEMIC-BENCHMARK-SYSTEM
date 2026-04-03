import mongoose from "mongoose";

const studentSchema = new mongoose.Schema(
  {
    roll: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    dept: { type: String, required: true, index: true },
    batch: { type: String, required: true, index: true },
    targetCgpa: { type: Number, default: null },
  },
  { timestamps: true }
);


export default mongoose.model("Student", studentSchema);
























