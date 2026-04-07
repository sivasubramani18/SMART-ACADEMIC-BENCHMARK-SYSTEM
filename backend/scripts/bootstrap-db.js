import dotenv from "dotenv";
import { connectDb } from "../lib/db.js";
import { ensureBootstrapData } from "../lib/bootstrap.js";

dotenv.config();

try {
  await connectDb();
  const out = await ensureBootstrapData();
  console.log(JSON.stringify(out));
  process.exit(0);
} catch (error) {
  console.error(error);
  process.exit(1);
}
