import { sql } from "drizzle-orm";
import { getDb } from "@/db";

/** Проверка живости приложения: отвечает 200, если приложение и база работают. */
export async function GET() {
  try {
    await getDb().execute(sql`select 1`);
    return Response.json({ status: "ok" });
  } catch {
    return Response.json({ status: "error", message: "База данных недоступна" }, { status: 503 });
  }
}
