import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { closeDb } from "@/db";
import {
  createAppointment,
  createService,
  getAppointment,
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

describe("приёмы в настоящей базе данных", () => {
  it("создаёт запись и сохраняет снимок услуги", async () => {
    const service = await makeService();
    const appt = await createAppointment(
      { serviceId: service.id, date: "2026-12-17", time: "10:00", clientName: "Анна" },
      TZ,
    );
    expect(appt.startsAt.toISOString()).toBe("2026-12-17T07:00:00.000Z");
    expect(appt.endsAt.toISOString()).toBe("2026-12-17T08:00:00.000Z");
    expect(appt.serviceNameSnapshot).toBe("Стрижка");
    expect(appt.priceRubSnapshot).toBe(1500);
    expect(appt.status).toBe("confirmed");
    expect(appt.clientPhone).toBeNull();

    // Меняем цену услуги — старые записи сохраняют прежнюю цену.
    await updateService(service.id, { name: "Стрижка новая", durationMin: 60, priceRub: 2000 });
    const again = await getAppointment(appt.id);
    expect(again?.priceRubSnapshot).toBe(1500);
    expect(again?.serviceNameSnapshot).toBe("Стрижка");
  });

  it("показывает приёмы за день в часовом поясе мастера", async () => {
    const service = await makeService();
    const input = (date: string, time: string, clientName: string) => ({
      serviceId: service.id,
      date,
      time,
      clientName,
    });
    // 23:30 по Москве 17-го — это 20:30 UTC 17-го; 00:30 по Москве 18-го — 21:30 UTC 17-го.
    await createAppointment(input("2026-12-17", "23:30", "Поздний"), TZ);
    await createAppointment(input("2026-12-18", "00:30", "Ранний"), TZ);
    await createAppointment(input("2026-12-17", "09:00", "Утренний"), TZ);

    const day17 = await listAppointmentsForDay("2026-12-17", TZ);
    expect(day17.map((a) => a.clientName)).toEqual(["Утренний", "Поздний"]);
    const day18 = await listAppointmentsForDay("2026-12-18", TZ);
    expect(day18.map((a) => a.clientName)).toEqual(["Ранний"]);
  });

  it("запрещает двойную запись на одно время", async () => {
    const service = await makeService();
    await createAppointment(
      { serviceId: service.id, date: "2026-12-17", time: "10:00", clientName: "Анна" },
      TZ,
    );
    await expect(
      createAppointment(
        { serviceId: service.id, date: "2026-12-17", time: "10:30", clientName: "Иван" },
        TZ,
      ),
    ).rejects.toBeInstanceOf(SlotTakenError);

    const all = await listAppointmentsForDay("2026-12-17", TZ);
    expect(all).toHaveLength(1);
  });

  it("разрешает запись вплотную: 10:00–11:00 и 11:00–12:00", async () => {
    const service = await makeService();
    await createAppointment(
      { serviceId: service.id, date: "2026-12-17", time: "10:00", clientName: "Анна" },
      TZ,
    );
    const next = await createAppointment(
      { serviceId: service.id, date: "2026-12-17", time: "11:00", clientName: "Иван" },
      TZ,
    );
    expect(next.clientName).toBe("Иван");
  });

  it("две одновременные заявки на одно время: проходит ровно одна", async () => {
    const service = await makeService();
    const attempt = (clientName: string) =>
      createAppointment(
        { serviceId: service.id, date: "2026-12-17", time: "12:00", clientName },
        TZ,
      );
    const results = await Promise.allSettled([attempt("Первая"), attempt("Вторая")]);
    const ok = results.filter((r) => r.status === "fulfilled");
    const failed = results.filter((r) => r.status === "rejected");
    expect(ok).toHaveLength(1);
    expect(failed).toHaveLength(1);
    expect((failed[0] as PromiseRejectedResult).reason).toBeInstanceOf(SlotTakenError);
    expect(await listAppointmentsForDay("2026-12-17", TZ)).toHaveLength(1);
  });

  it("отмена освобождает время", async () => {
    const service = await makeService();
    const appt = await createAppointment(
      { serviceId: service.id, date: "2026-12-17", time: "10:00", clientName: "Анна" },
      TZ,
    );
    await setAppointmentStatus(appt.id, "cancelled");
    const replacement = await createAppointment(
      { serviceId: service.id, date: "2026-12-17", time: "10:30", clientName: "Иван" },
      TZ,
    );
    expect(replacement.status).toBe("confirmed");
    // Отменённая запись остаётся в журнале рядом с новой.
    const day = await listAppointmentsForDay("2026-12-17", TZ);
    expect(day).toHaveLength(2);
  });

  it("нельзя записать на несуществующую или отключённую услугу", async () => {
    const service = await makeService();
    await setServiceActive(service.id, false);
    await expect(
      createAppointment(
        { serviceId: service.id, date: "2026-12-17", time: "10:00", clientName: "Анна" },
        TZ,
      ),
    ).rejects.toBeInstanceOf(NotFoundError);
    await expect(
      createAppointment(
        { serviceId: 9999, date: "2026-12-17", time: "10:00", clientName: "Анна" },
        TZ,
      ),
    ).rejects.toBeInstanceOf(NotFoundError);
  });

  it("не позволяет вернуть отменённую запись на занятое время", async () => {
    const service = await makeService();
    const first = await createAppointment(
      { serviceId: service.id, date: "2026-12-17", time: "10:00", clientName: "Анна" },
      TZ,
    );
    await setAppointmentStatus(first.id, "cancelled");
    await createAppointment(
      { serviceId: service.id, date: "2026-12-17", time: "10:30", clientName: "Иван" },
      TZ,
    );
    await expect(setAppointmentStatus(first.id, "confirmed")).rejects.toBeInstanceOf(SlotTakenError);
  });

  it("список услуг: все или только активные", async () => {
    const a = await makeService("Борода", 30, 800);
    await makeService("Стрижка", 60, 1500);
    await setServiceActive(a.id, false);
    expect(await listServices()).toHaveLength(2);
    expect((await listServices({ onlyActive: true })).map((s) => s.name)).toEqual(["Стрижка"]);
  });
});
