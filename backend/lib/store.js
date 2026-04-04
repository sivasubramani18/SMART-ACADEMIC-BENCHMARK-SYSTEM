import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { buildSeedData } from "../data/seedData.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataFile = path.join(__dirname, "..", "data", "store.json");

function ensureDataDir() {
  fs.mkdirSync(path.dirname(dataFile), { recursive: true });
}

export function seedStore() {
  ensureDataDir();
  const seed = buildSeedData();
  fs.writeFileSync(dataFile, JSON.stringify(seed, null, 2));
  return seed;
}

export function readStore() {
  ensureDataDir();
  if (!fs.existsSync(dataFile)) {
    return seedStore();
  }

  const raw = fs.readFileSync(dataFile, "utf-8");
  return JSON.parse(raw);
}

export function writeStore(data) {
  ensureDataDir();
  const nextData = { ...data, generatedAt: new Date().toISOString() };
  fs.writeFileSync(dataFile, JSON.stringify(nextData, null, 2));
  return nextData;
}

export function updateStore(updater) {
  const current = readStore();
  const updated = updater(structuredClone(current));
  return writeStore(updated);
}

export function getStoreFilePath() {
  return dataFile;
}
