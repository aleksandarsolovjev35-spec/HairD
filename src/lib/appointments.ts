import { and, asc, eq, gte, inArray, lt } from "drizzle-orm";
import { closeDb, getDb } from "@/db";
import { appointments, services, settings } from "@/db/schema";
import {
  ACTIVE_STATUSES,
  type AppointmentInput,
  type AppointmentStatus,
  type ServiceInput,
} from "./validation";
import { SlotTakenError, NotFoundError } from "./errors";
import { addMinutes, dayRangeUtc, zonedToUtc } from "./schedule";

// ---------- Настройки ----------

export async function getSettings(): Promise<{ timezone: string }> {
  const db = getDb();
  const rows = await db.select().from(settings).where(eq(settings.id, 1)).limit(1);
  if (rows.length > 0) return { timezone: rows[0].timezone };
  // Создаём строку настроек по умолчанию при первом обращении.
  await db.insert(settings).values({ id: 1 }).onConflictDoNothing();
  return { timezone: "Europe/Moscow" };
}

export async function updateTimezone(timezone: string): Promise<void> {
  const db = getDb();
  await db
    .insert(settings)
    .values({ id: 1, timezone })
    .onConflictDoUpdate({ target: settings.id, set: { timezone, updatedAt: new Date() } });
}

// ---------- Услуги ----------

export type ServiceRow = typeof services.$inferSelect;

export async function listServices(opts: { onlyActive?: boolean } = {}): Promise<ServiceRow[]> {
  const db = getDb();
  const query = db.select().from(services).orderBy(asc(services.name));
  if (opts.onlyActive) return query.where(eq(services.isActive, true));
  return query;
}

export async function getService(id: number): Promise<ServiceRow | null> {
  const db = getDb();
  const rows = await db.select().from(services).where(eq(services.id, id)).limit(1);
  return rows[0] ?? null;
}

export async function createService(input: ServiceInput): Promise<ServiceRow> {
  const db = getDb();
  const [row] = await db
    .insert(services)
    .values({ name: input.name, durationMin: input.durationMin, priceRub: input.priceRub })
    .returning();
  return row;
}

export async function updateService(id: number, input: ServiceInput): Promise<ServiceRow> {
  const db = getDb();
  const [row] = await db
    .update(services)
    .set({ name: input.name, durationMin: input.durationMin, priceRub: input.priceRub })
    .where(eq(services.id, id))
    .returning();
  if (!row) throw new NotFoundError("Услуга не найдена");
  return row;
}

export async function setServiceActive(id: number, isActive: boolean): Promise<ServiceRow> {
  const db = getDb();
  const [row] = await db
    .update(services)
    .set({ isActive })
    .where(eq(services.id, id))
    .returning();
  if (!row) throw new NotFoundError("Услуга не найдена");
  return row;
}

// ---------- Приёмы ----------

export type AppointmentRow = typeof appointments.$inferSelect;

/** Ошибка PostgreSQL: нарушено exclusion-ограничение (двойная запись). */
function isExclusionViolation(error: unknown): boolean {
  let current: unknown = error;
  for (let depth = 0; depth < 5 && current && typeof current === "object"; depth++) {
    const candidate = current as { code?: string; cause?: unknown };
    if (candidate.code === "23P01") return true;
    current = candidate.cause;
  }
  return false;
}

/**
 * Создаёт запись клиента.
 * Время начала/окончания считается по услуге (снимок сохраняется в записи).
 * Двойная запись исключается и проверкой, и ограничением в базе (на случай гонки).
 */
export async function createAppointment(
  input: AppointmentInput,
  timeZone: string,
): Promise<AppointmentRow> {
  const db = getDb();
  const service = await getService(input.serviceId);
  if (!service || !service.isActive) {
    throw new NotFoundError("Услуга не найдена");
  }
  const startsAt = zonedToUtc(input.date, input.time, timeZone);
  const endsAt = addMinutes(startsAt, service.durationMin);

  try {
    const [row] = await db
      .insert(appointments)
      .values({
        serviceId: service.id,
        clientName: input.clientName,
        clientPhone: input.clientPhone?.trim() ? input.clientPhone.trim() : null,
        notes: input.notes?.trim() ? input.notes.trim() : null,
        startsAt,
        endsAt,
        status: "confirmed",
        source: "master",
        serviceNameSnapshot: service.name,
        priceRubSnapshot: service.priceRub,
        durationMinSnapshot: service.durationMin,
      })
      .returning();
    return row;
  } catch (error) {
    if (isExclusionViolation(error)) throw new SlotTakenError();
    throw error;
  }
}

/** Приёмы за один день (в часовом поясе мастера), по порядку времени. */
export async function listAppointmentsForDay(
  dateISO: string,
  timeZone: string,
): Promise<AppointmentRow[]> {
  const db = getDb();
  const { start, end } = dayRangeUtc(dateISO, timeZone);
  return db
    .select()
    .from(appointments)
    .where(and(gte(appointments.startsAt, start), lt(appointments.startsAt, end)))
    .orderBy(asc(appointments.startsAt));
}

/** Активные приёмы, пересекающиеся с интервалом [start, end) — для проверки занятости. */
export async function listActiveOverlaps(start: Date, end: Date): Promise<AppointmentRow[]> {
  const db = getDb();
  return db
    .select()
    .from(appointments)
    .where(
      and(
        inArray(appointments.status, [...ACTIVE_STATUSES]),
        lt(appointments.startsAt, end),
        gte(appointments.endsAt, start),
      ),
    );
}

export async function getAppointment(id: number): Promise<AppointmentRow | null> {
  const db = getDb();
  const rows = await db.select().from(appointments).where(eq(appointments.id, id)).limit(1);
  return rows[0] ?? null;
}

/** Меняет статус приёма. Освобождение времени происходит автоматически. */
export async function setAppointmentStatus(
  id: number,
  status: AppointmentStatus,
): Promise<AppointmentRow> {
  const db = getDb();
  const [row] = await db
    .update(appointments)
    .set({ status, updatedAt: new Date() })
    .where(eq(appointments.id, id))
    .returning();
  if (!row) throw new NotFoundError("Запись не найдена");
  return row;
}

export { closeDb };
