import mongoose from "mongoose";

const academicSchema = new mongoose.Schema(
  {
    roll: { type: String, required: true, index: true },
    sem: { type: Number, required: true, index: true },
    sgpa: { type: Number, default: null },
    cgpa: { type: Number, default: null },
    attendance: { type: Number, default: null },
  },
  { timestamps: true }
);

academicSchema.index({ roll: 1, sem: 1 }, { unique: true });

export default mongoose.model("Academic", academicSchema);
