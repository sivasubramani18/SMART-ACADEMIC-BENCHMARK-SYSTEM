import mongoose from "mongoose";

let connectPromise = null;

export async function connectDb() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!connectPromise) {
    const mongoUrl = process.env.MONGO_URL;
    if (!mongoUrl) {
      throw new Error("MONGO_URL is not configured");
    }

    connectPromise = mongoose.connect(mongoUrl, {
      dbName: process.env.MONGO_DB_NAME || "benchmarkdb",
    });
  }

  await connectPromise;
  return mongoose.connection;
}
