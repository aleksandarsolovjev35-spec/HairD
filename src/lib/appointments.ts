import { and, asc, eq, gte, lt } from "drizzle-orm";
import { getDb } from "@/db";
import { appointments, services, settings } from "@/db/schema";
import { NotFoundError, SlotTakenError } from "./errors";
import { addMinutes, dayRangeUtc, zonedToUtc } from "./schedule";
import type { AppointmentInput, AppointmentStatus, ServiceInput } from "./validation";

export type Service = typeof services.$inferSelect;
export type Appointment = typeof appointments.$inferSelect;

export async function getSettings(): Promise<{ timezone: string }> {
  const db = getDb();
  const [row] = await db.select().from(settings).where(eq(settings.id, 1)).limit(1);
  if (row) return { timezone: row.timezone };
  await db.insert(settings).values({ id: 1 }).onConflictDoNothing();
  return { timezone: "Europe/Moscow" };
}

export async function updateTimezone(timezone: string): Promise<void> {
  await getDb()
    .insert(settings)
    .values({ id: 1, timezone })
    .onConflictDoUpdate({
      target: settings.id,
      set: { timezone, updatedAt: new Date() },
    });
}

export async function listServices({ onlyActive = false } = {}): Promise<Service[]> {
  const query = getDb().select().from(services).orderBy(asc(services.name));
  return onlyActive ? query.where(eq(services.isActive, true)) : query;
}

async function getService(id: number): Promise<Service | null> {
  const [row] = await getDb().select().from(services).where(eq(services.id, id)).limit(1);
  return row ?? null;
}

export async function createService(input: ServiceInput): Promise<Service> {
  const [row] = await getDb().insert(services).values(input).returning();
  return row;
}

export async function updateService(id: number, input: ServiceInput): Promise<Service> {
  const [row] = await getDb().update(services).set(input).where(eq(services.id, id)).returning();
  if (!row) throw new NotFoundError("Услуга не найдена");
  return row;
}

export async function setServiceActive(id: number, isActive: boolean): Promise<Service> {
  const [row] = await getDb().update(services).set({ isActive }).where(eq(services.id, id)).returning();
  if (!row) throw new NotFoundError("Услуга не найдена");
  return row;
}

function isExclusionViolation(error: unknown): boolean {
  let current: unknown = error;
  for (let depth = 0; depth < 5 && current && typeof current === "object"; depth++) {
    const candidate = current as { code?: string; cause?: unknown };
    if (candidate.code === "23P01") return true;
    current = candidate.cause;
  }
  return false;
}

export async function createAppointment(input: AppointmentInput, timeZone: string): Promise<Appointment> {
  const service = await getService(input.serviceId);
  if (!service || !service.isActive) throw new NotFoundError("Услуга не найдена");

  const startsAt = zonedToUtc(input.date, input.time, timeZone);
  const endsAt = addMinutes(startsAt, service.durationMin);

  try {
    const [row] = await getDb()
      .insert(appointments)
      .values({
        serviceId: service.id,
        clientName: input.clientName,
        clientPhone: input.clientPhone?.trim() || null,
        notes: input.notes?.trim() || null,
        startsAt,
        endsAt,
        status: "confirmed",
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

export async function listAppointmentsForDay(dateISO: string, timeZone: string): Promise<Appointment[]> {
  const { start, end } = dayRangeUtc(dateISO, timeZone);
  return getDb()
    .select()
    .from(appointments)
    .where(and(gte(appointments.startsAt, start), lt(appointments.startsAt, end)))
    .orderBy(asc(appointments.startsAt));
}

export async function setAppointmentStatus(id: number, status: AppointmentStatus): Promise<Appointment> {
  try {
    const [row] = await getDb()
      .update(appointments)
      .set({ status, updatedAt: new Date() })
      .where(eq(appointments.id, id))
      .returning();
    if (!row) throw new NotFoundError("Запись не найдена");
    return row;
  } catch (error) {
    if (isExclusionViolation(error)) throw new SlotTakenError();
    throw error;
  }
}
