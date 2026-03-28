import fs from "node:fs/promises";
import path from "node:path";
import { CartComparisonResponse, RefreshJobRecord, SearchComparisonResponse } from "@/lib/types";

const dataDir = path.join(process.cwd(), "data");
const searchPath = path.join(dataDir, "search-cache.json");
const cartPath = path.join(dataDir, "cart-cache.json");
const jobsPath = path.join(dataDir, "jobs.json");

async function ensureDataDir() {
  await fs.mkdir(dataDir, { recursive: true });
}

export async function readSearchCache() {
  await ensureDataDir();
  try {
    const file = await fs.readFile(searchPath, "utf8");
    return JSON.parse(file) as SearchComparisonResponse;
  } catch {
    return null;
  }
}

export async function writeSearchCache(payload: SearchComparisonResponse) {
  await ensureDataDir();
  await fs.writeFile(searchPath, JSON.stringify(payload, null, 2), "utf8");
}

export async function readCartCache() {
  await ensureDataDir();
  try {
    const file = await fs.readFile(cartPath, "utf8");
    return JSON.parse(file) as CartComparisonResponse;
  } catch {
    return null;
  }
}

export async function writeCartCache(payload: CartComparisonResponse) {
  await ensureDataDir();
  await fs.writeFile(cartPath, JSON.stringify(payload, null, 2), "utf8");
}

export async function readJobs() {
  await ensureDataDir();
  try {
    const file = await fs.readFile(jobsPath, "utf8");
    return JSON.parse(file) as RefreshJobRecord[];
  } catch {
    return [];
  }
}

export async function writeJobs(payload: RefreshJobRecord[]) {
  await ensureDataDir();
  await fs.writeFile(jobsPath, JSON.stringify(payload, null, 2), "utf8");
}
