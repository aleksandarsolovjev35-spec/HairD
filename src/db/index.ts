import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

type Db = NodePgDatabase<typeof schema>;

// Next.js в режиме разработки перезагружает модули при изменениях.
// Пул соединений кладём в globalThis, чтобы не открывать новые соединения каждый раз.
const globalForDb = globalThis as unknown as {
  hairdPool?: Pool;
  hairdDb?: Db;
};

export function getPool(): Pool {
  if (!globalForDb.hairdPool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error("Не задана переменная окружения DATABASE_URL");
    }
    globalForDb.hairdPool = new Pool({ connectionString });
  }
  return globalForDb.hairdPool;
}

export function getDb(): Db {
  if (!globalForDb.hairdDb) {
    globalForDb.hairdDb = drizzle(getPool(), { schema });
  }
  return globalForDb.hairdDb;
}

/** Закрыть соединения (используется в тестах и скриптах). */
export async function closeDb(): Promise<void> {
  if (globalForDb.hairdPool) {
    await globalForDb.hairdPool.end();
    globalForDb.hairdPool = undefined;
    globalForDb.hairdDb = undefined;
  }
}
