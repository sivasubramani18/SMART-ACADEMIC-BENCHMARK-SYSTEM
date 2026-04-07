import mongoose from "mongoose";

const facultySchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, index: true },
    dept: { type: String, required: true, index: true },
    designation: { type: String, default: "Assistant Professor" },
    phone: { type: String, default: "" },
    officeLocation: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.model("Faculty", facultySchema);
