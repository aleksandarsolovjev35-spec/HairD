import "dotenv/config";
import path from "node:path";
import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";

/**
 * Применяет миграции из папки drizzle/ к базе из DATABASE_URL.
 * Используется при развёртывании: npm run db:deploy
 * Повторный запуск безопасен — уже применённые миграции пропускаются.
 */
async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("Не задана переменная окружения DATABASE_URL");

  const pool = new Pool({ connectionString });
  try {
    const db = drizzle(pool);
    await migrate(db, { migrationsFolder: path.resolve(__dirname, "..", "drizzle") });
    console.log("Миграции применены.");
  } finally {
    await pool.end();
  }
}

main().catch((error) => {
  console.error("Ошибка миграции:", error);
  process.exitCode = 1;
});
