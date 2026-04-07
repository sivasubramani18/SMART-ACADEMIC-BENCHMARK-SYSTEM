import mongoose from "mongoose";

const subjectMarkSchema = new mongoose.Schema(
  {
    roll: { type: String, required: true, index: true },
    sem: { type: Number, required: true, index: true },
    subjectCode: { type: String, required: true, index: true },
    subjectName: { type: String, required: true },
    category: { type: String, enum: ["THEORY", "PRACTICAL"], default: "THEORY" },
    credits: { type: Number, default: 0 },
    mark: { type: Number, default: 0 },
    gradePoint: { type: Number, default: 0 },
    status: { type: String, default: "PASS" },
  },
  { timestamps: true }
);

subjectMarkSchema.index({ roll: 1, sem: 1, subjectCode: 1 }, { unique: true });

export default mongoose.model("SubjectMark", subjectMarkSchema);
