import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

const globalForDb = globalThis as unknown as { hairdPool?: Pool };

export function getDb() {
  if (!globalForDb.hairdPool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) throw new Error("Не задана DATABASE_URL");
    globalForDb.hairdPool = new Pool({ connectionString });
  }
  return drizzle(globalForDb.hairdPool, { schema });
}

export async function closeDb(): Promise<void> {
  if (globalForDb.hairdPool) {
    await globalForDb.hairdPool.end();
    globalForDb.hairdPool = undefined;
  }
}
