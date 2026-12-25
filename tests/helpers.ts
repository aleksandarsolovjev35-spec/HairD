import { readFileSync } from "node:fs";
import path from "node:path";
import { Pool } from "pg";
import { closeDb } from "@/db";

/** Строка подключения к тестовой базе (из TEST_DATABASE_URL). */
export function testDatabaseUrl(): string {
  const url = process.env.TEST_DATABASE_URL;
  if (!url) throw new Error("Не задана переменная окружения TEST_DATABASE_URL");
  return url;
}

const MIGRATIONS_DIR = path.resolve(__dirname, "..", "drizzle");

/**
 * Приводит тестовую базу к чистой схеме: удаляет все таблицы и применяет
 * все миграции из drizzle/ по порядку. Так тесты проверяют ровно то,
 * что будет развёрнуто на сервере.
 */
export async function resetTestDatabase(): Promise<void> {
  // Приложение держит пул на DATABASE_URL — в тестах он указывает на тестовую базу.
  process.env.DATABASE_URL = testDatabaseUrl();
  await closeDb();

  const pool = new Pool({ connectionString: testDatabaseUrl() });
  try {
    await pool.query("DROP SCHEMA IF EXISTS public CASCADE; CREATE SCHEMA public;");
    await pool.query("DROP SCHEMA IF EXISTS drizzle CASCADE;");
    const journal = JSON.parse(
      readFileSync(path.join(MIGRATIONS_DIR, "meta", "_journal.json"), "utf8"),
    ) as { entries: { tag: string }[] };
    for (const entry of journal.entries) {
      const sql = readFileSync(path.join(MIGRATIONS_DIR, `${entry.tag}.sql`), "utf8");
      await pool.query(sql);
    }
  } finally {
    await pool.end();
  }
}

/** Удаляет все данные из таблиц, но не трогает схему (быстрее, чем пересоздавать). */
export async function truncateAll(): Promise<void> {
  process.env.DATABASE_URL = testDatabaseUrl();
  const pool = new Pool({ connectionString: testDatabaseUrl() });
  try {
    await pool.query("TRUNCATE appointments, services, settings RESTART IDENTITY CASCADE;");
  } finally {
    await pool.end();
  }
}
