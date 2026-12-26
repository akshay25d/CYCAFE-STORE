import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import type { StoreDatabase } from "../types";
import { createInitialSeedData } from "./seed-data";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "cycafe-store.json");

let writeQueue: Promise<unknown> = Promise.resolve();
let seedPromise: Promise<StoreDatabase> | null = null;

function isValidStoreDatabase(value: unknown): value is StoreDatabase {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<StoreDatabase>;
  return (
    Array.isArray(candidate.categories) &&
    Array.isArray(candidate.applications) &&
    Array.isArray(candidate.releases) &&
    Array.isArray(candidate.reviews) &&
    Array.isArray(candidate.downloadEvents) &&
    Array.isArray(candidate.contactSubmissions) &&
    Array.isArray(candidate.auditLogs)
  );
}

async function ensureDataDir(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

async function atomicWriteFile(filePath: string, data: string): Promise<void> {
  await ensureDataDir();
  const tempFile = `${filePath}.${process.pid}.${crypto.randomBytes(6).toString("hex")}.tmp`;
  await fs.writeFile(tempFile, data, "utf8");
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      await fs.rename(tempFile, filePath);
      return;
    } catch (err) {
      const code = (err as NodeJS.ErrnoException)?.code;
      if (attempt < 3 && (code === "EPERM" || code === "EBUSY" || code === "EACCES")) {
        await new Promise((r) => setTimeout(r, 30 * (attempt + 1)));
        continue;
      }
      if (code === "EPERM" || code === "EBUSY" || code === "EACCES") {
        // Fallback for Windows antivirus/filesystem rename contention
        await fs.unlink(tempFile).catch(() => {});
        await fs.writeFile(filePath, data, "utf8");
        return;
      }
      await fs.unlink(tempFile).catch(() => {});
      throw err;
    }
  }
}

async function seedIfNeeded(): Promise<StoreDatabase> {
  if (!seedPromise) {
    seedPromise = (async () => {
      await ensureDataDir();
      try {
        const raw = await fs.readFile(DB_FILE, "utf8");
        const parsed: unknown = JSON.parse(raw);
        if (isValidStoreDatabase(parsed)) {
          return parsed;
        }
      } catch {
        // Proceed to seed below
      }
      const seeded = createInitialSeedData();
      await atomicWriteFile(DB_FILE, JSON.stringify(seeded, null, 2));
      return seeded;
    })().finally(() => {
      seedPromise = null;
    });
  }
  return seedPromise;
}

async function loadOrSeedDb(): Promise<StoreDatabase> {
  await ensureDataDir();

  try {
    const raw = await fs.readFile(DB_FILE, "utf8");
    const parsed: unknown = JSON.parse(raw);
    if (isValidStoreDatabase(parsed)) {
      return parsed;
    }
    console.warn(
      "[cycafe-store] data/cycafe-store.json failed schema check; re-seeding initial data."
    );
  } catch (err) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code !== "ENOENT") {
      console.warn(
        "[cycafe-store] Failed to read data/cycafe-store.json; re-seeding initial data.",
        err
      );
    }
  }

  return seedIfNeeded();
}

/**
 * Generates a collision-resistant identifier with an optional prefix.
 */
export function generateId(prefix = "id"): string {
  const randomPart =
    typeof crypto.randomUUID === "function"
      ? crypto.randomUUID().replace(/-/g, "").slice(0, 12)
      : crypto.randomBytes(6).toString("hex");
  const cleanPrefix = prefix.trim().replace(/[^a-zA-Z0-9_-]/g, "") || "id";
  return `${cleanPrefix}_${Date.now().toString(36)}_${randomPart}`;
}

/**
 * Reads the current database snapshot from disk, auto-seeding if missing or corrupted.
 */
export async function readDb(): Promise<StoreDatabase> {
  // Wait for any in-flight write to complete so reads never see stale state during mutations.
  await writeQueue.catch(() => {});
  return loadOrSeedDb();
}

/**
 * Atomically writes the complete database object to disk via a serialized mutex queue.
 */
export async function writeDb(db: StoreDatabase): Promise<void> {
  const run = async () => {
    await atomicWriteFile(DB_FILE, JSON.stringify(db, null, 2));
  };
  const next = writeQueue.then(run, run);
  writeQueue = next;
  await next;
}

/**
 * Serializes a read-modify-write transaction against the JSON store so concurrent
 * requests cannot overwrite each other's updates.
 */
export async function mutateDb<T>(
  mutator: (db: StoreDatabase) => T | Promise<T>
): Promise<T> {
  let result!: T;
  const run = async () => {
    const db = await loadOrSeedDb();
    result = await mutator(db);
    await atomicWriteFile(DB_FILE, JSON.stringify(db, null, 2));
  };
  const next = writeQueue.then(run, run);
  writeQueue = next;
  await next;
  return result;
}
