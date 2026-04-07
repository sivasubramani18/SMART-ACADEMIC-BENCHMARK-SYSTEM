import User from "../models/User.js";
import Faculty from "../models/Faculty.js";
import Student from "../models/Student.js";
import Academic from "../models/Academic.js";
import SubjectMark from "../models/SubjectMark.js";
import PSResult from "../models/PSResult.js";
import Activity from "../models/Activity.js";
import Announcement from "../models/Announcement.js";
import Intervention from "../models/Intervention.js";
import { buildMongoSeedData } from "../data/mongoSeed.js";

export async function ensureBootstrapData() {
  const existingStudents = await Student.countDocuments();
  const existingAdmins = await User.countDocuments({ role: "admin" });

  if (existingStudents >= 100 && existingAdmins > 0) {
    return { seeded: false, studentCount: existingStudents };
  }

  const seed = buildMongoSeedData(120);

  if (existingAdmins === 0) {
    await User.insertMany(seed.users.filter((user) => user.role === "admin"), { ordered: false }).catch(() => {});
  }

  if (await Faculty.countDocuments() === 0) {
    await Faculty.insertMany(seed.facultyProfiles, { ordered: false }).catch(() => {});
  }

  if (existingStudents < 100) {
    await User.insertMany(seed.users.filter((user) => user.role !== "admin"), { ordered: false }).catch(() => {});
    await Student.insertMany(seed.students, { ordered: false }).catch(() => {});
    await Academic.insertMany(seed.academics, { ordered: false }).catch(() => {});
    await SubjectMark.insertMany(seed.subjects, { ordered: false }).catch(() => {});
    await PSResult.insertMany(seed.psResults, { ordered: false }).catch(() => {});
    await Activity.insertMany(seed.activities, { ordered: false }).catch(() => {});
  }

  if (await Announcement.countDocuments() === 0 && seed.announcements.length) {
    await Announcement.insertMany(seed.announcements, { ordered: false }).catch(() => {});
  }

  if (await Intervention.countDocuments() === 0 && seed.interventions.length) {
    await Intervention.insertMany(seed.interventions, { ordered: false }).catch(() => {});
  }

  return { seeded: true, studentCount: await Student.countDocuments() };
}
