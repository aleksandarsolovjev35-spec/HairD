import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { Pool } from "pg";
import { closeDb } from "@/db";

const migrationsDir = path.resolve(__dirname, "..", "drizzle");

function testDatabaseUrl(): string {
  const url = process.env.TEST_DATABASE_URL;
  if (!url) throw new Error("Не задана TEST_DATABASE_URL");
  return url;
}

export async function resetTestDatabase(): Promise<void> {
  process.env.DATABASE_URL = testDatabaseUrl();
  await closeDb();
  const pool = new Pool({ connectionString: testDatabaseUrl() });
  try {
    await pool.query("DROP SCHEMA IF EXISTS public CASCADE; CREATE SCHEMA public;");
    await pool.query("DROP SCHEMA IF EXISTS drizzle CASCADE;");
    const files = readdirSync(migrationsDir).filter((file) => file.endsWith(".sql")).sort();
    for (const file of files) {
      await pool.query(readFileSync(path.join(migrationsDir, file), "utf8"));
    }
  } finally {
    await pool.end();
  }
}

export async function truncateAll(): Promise<void> {
  process.env.DATABASE_URL = testDatabaseUrl();
  const pool = new Pool({ connectionString: testDatabaseUrl() });
  try {
    await pool.query("TRUNCATE appointments, services, settings RESTART IDENTITY CASCADE;");
  } finally {
    await pool.end();
  }
}
