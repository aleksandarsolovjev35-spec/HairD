import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { closeDb } from "@/db";
import {
  createAppointment,
  createService,
  listAppointmentsForDay,
  listServices,
  setAppointmentStatus,
  setServiceActive,
  updateService,
} from "@/lib/appointments";
import { NotFoundError, SlotTakenError } from "@/lib/errors";
import { resetTestDatabase, truncateAll } from "./helpers";

const TZ = "Europe/Moscow";

beforeAll(async () => {
  await resetTestDatabase();
});

beforeEach(async () => {
  await truncateAll();
});

afterAll(async () => {
  await closeDb();
});

async function makeService(name = "Стрижка", durationMin = 60, priceRub = 1500) {
  return createService({ name, durationMin, priceRub });
}

function appointmentInput(serviceId: number, date = "2026-12-17", time = "10:00", clientName = "Анна") {
  return { serviceId, date, time, clientName };
}

describe("записи в PostgreSQL", () => {
  it("создаёт запись в UTC и сохраняет снимок услуги", async () => {
    const service = await makeService();
    const created = await createAppointment(appointmentInput(service.id), TZ);
    expect(created.startsAt.toISOString()).toBe("2026-12-17T07:00:00.000Z");
    expect(created.endsAt.toISOString()).toBe("2026-12-17T08:00:00.000Z");
    expect(created.serviceNameSnapshot).toBe("Стрижка");

    await updateService(service.id, { name: "Новая стрижка", durationMin: 60, priceRub: 2000 });
    const [stored] = await listAppointmentsForDay("2026-12-17", TZ);
    expect(stored?.priceRubSnapshot).toBe(1500);
    expect(stored?.serviceNameSnapshot).toBe("Стрижка");
  });

  it("показывает записи выбранного дня в часовом поясе мастера", async () => {
    const service = await makeService();
    await createAppointment(appointmentInput(service.id, "2026-12-17", "23:30", "Поздний"), TZ);
    await createAppointment(appointmentInput(service.id, "2026-12-18", "00:30", "Ранний"), TZ);
    await createAppointment(appointmentInput(service.id, "2026-12-17", "09:00", "Утренний"), TZ);

    expect((await listAppointmentsForDay("2026-12-17", TZ)).map((item) => item.clientName)).toEqual(["Утренний", "Поздний"]);
    expect((await listAppointmentsForDay("2026-12-18", TZ)).map((item) => item.clientName)).toEqual(["Ранний"]);
  });

  it("запрещает пересекающуюся запись", async () => {
    const service = await makeService();
    await createAppointment(appointmentInput(service.id), TZ);
    await expect(
      createAppointment(appointmentInput(service.id, "2026-12-17", "10:30", "Иван"), TZ),
    ).rejects.toBeInstanceOf(SlotTakenError);
    expect(await listAppointmentsForDay("2026-12-17", TZ)).toHaveLength(1);
  });

  it("разрешает записи вплотную", async () => {
    const service = await makeService();
    await createAppointment(appointmentInput(service.id), TZ);
    const next = await createAppointment(appointmentInput(service.id, "2026-12-17", "11:00", "Иван"), TZ);
    expect(next.clientName).toBe("Иван");
  });

  it("пропускает только одну из одновременных заявок", async () => {
    const service = await makeService();
    const attempt = (clientName: string) =>
      createAppointment(appointmentInput(service.id, "2026-12-17", "12:00", clientName), TZ);
    const results = await Promise.allSettled([attempt("Первая"), attempt("Вторая")]);
    expect(results.filter((result) => result.status === "fulfilled")).toHaveLength(1);
    const failed = results.filter((result) => result.status === "rejected") as PromiseRejectedResult[];
    expect(failed).toHaveLength(1);
    expect(failed[0]?.reason).toBeInstanceOf(SlotTakenError);
    expect(await listAppointmentsForDay("2026-12-17", TZ)).toHaveLength(1);
  });

  it("отмена освобождает время", async () => {
    const service = await makeService();
    const first = await createAppointment(appointmentInput(service.id), TZ);
    await setAppointmentStatus(first.id, "cancelled");
    const replacement = await createAppointment(appointmentInput(service.id, "2026-12-17", "10:30", "Иван"), TZ);
    expect(replacement.status).toBe("confirmed");
    expect(await listAppointmentsForDay("2026-12-17", TZ)).toHaveLength(2);
  });

  it("не позволяет вернуть запись на занятое время", async () => {
    const service = await makeService();
    const first = await createAppointment(appointmentInput(service.id), TZ);
    await setAppointmentStatus(first.id, "cancelled");
    await createAppointment(appointmentInput(service.id, "2026-12-17", "10:30", "Иван"), TZ);
    await expect(setAppointmentStatus(first.id, "confirmed")).rejects.toBeInstanceOf(SlotTakenError);
  });

  it("не принимает неактивную или несуществующую услугу", async () => {
    const service = await makeService();
    await setServiceActive(service.id, false);
    await expect(createAppointment(appointmentInput(service.id), TZ)).rejects.toBeInstanceOf(NotFoundError);
    await expect(createAppointment(appointmentInput(9999), TZ)).rejects.toBeInstanceOf(NotFoundError);
  });

  it("отбирает только активные услуги для формы записи", async () => {
    const hidden = await makeService("Борода", 30, 800);
    await makeService("Стрижка", 60, 1500);
    await setServiceActive(hidden.id, false);
    expect(await listServices()).toHaveLength(2);
    expect((await listServices({ onlyActive: true })).map((service) => service.name)).toEqual(["Стрижка"]);
  });
});
