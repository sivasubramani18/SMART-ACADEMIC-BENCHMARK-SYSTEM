import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import User from "./models/User.js";

dotenv.config();

async function createFaculty() {
  try {
    await mongoose.connect(process.env.MONGO_URL);
    console.log("Connected to MongoDB");

    const email = "smith.faculty@clg.com".toLowerCase().trim();
    const existing = await User.findOne({ email });
    if (existing) {
      console.log("Faculty user already exists!");
      process.exit(0);
    }

    const passwordHash = await bcrypt.hash("password123", 10);
    
    await User.create({
      name: "Dr. Smith",
      email,
      passwordHash,
      role: "faculty",
      roll: null,
      dept: "CSE",
    });

    console.log("Faculty user created successfully!");
    console.log("Email: smith.faculty@clg.com");
    console.log("Password: password123");
    console.log("Department: CSE");
    process.exit(0);

  } catch (err) {
    console.error("Error creating user:", err);
    process.exit(1);
  }
}

createFaculty();
