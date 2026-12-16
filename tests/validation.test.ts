import { describe, expect, it } from "vitest";
import { appointmentInputSchema, fieldErrorsFrom, serviceInputSchema } from "@/lib/validation";

describe("валидация записи клиента", () => {
  const valid = {
    serviceId: "1",
    date: "2026-12-17",
    time: "10:00",
    clientName: "  Анна  ",
    clientPhone: "+7 999 123-45-67",
    notes: "",
  };

  it("принимает корректные данные и очищает поля", () => {
    const result = appointmentInputSchema.parse(valid);
    expect(result.serviceId).toBe(1);
    expect(result.clientName).toBe("Анна");
    expect(result.clientPhone).toBe("+7 999 123-45-67");
  });

  it("телефон и заметка необязательны", () => {
    const result = appointmentInputSchema.parse({
      serviceId: "2",
      date: "2026-12-17",
      time: "09:30",
      clientName: "Иван",
    });
    expect(result.clientPhone).toBeUndefined();
    expect(result.notes).toBeUndefined();
  });

  it("отклоняет пустое имя и возвращает понятное сообщение", () => {
    const parsed = appointmentInputSchema.safeParse({ ...valid, clientName: "   " });
    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      expect(fieldErrorsFrom(parsed.error).clientName).toBe("Укажите имя клиента");
    }
  });

  it("отклоняет некорректные время, дату и телефон", () => {
    const parsed = appointmentInputSchema.safeParse({
      ...valid,
      time: "25:00",
      date: "2026-02-31",
      clientPhone: "abc",
    });
    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      const errors = fieldErrorsFrom(parsed.error);
      expect(errors.time).toContain("ЧЧ:ММ");
      expect(errors.date).toBeTruthy();
      expect(errors.clientPhone).toContain("телефон");
    }
  });

  it("граничные значения времени: 00:00 и 23:59 допустимы, 24:00 — нет", () => {
    expect(appointmentInputSchema.safeParse({ ...valid, time: "00:00" }).success).toBe(true);
    expect(appointmentInputSchema.safeParse({ ...valid, time: "23:59" }).success).toBe(true);
    expect(appointmentInputSchema.safeParse({ ...valid, time: "24:00" }).success).toBe(false);
  });
});

describe("валидация услуги", () => {
  it("принимает корректные данные", () => {
    const result = serviceInputSchema.parse({ name: " Стрижка ", durationMin: "45", priceRub: "1500" });
    expect(result).toEqual({ name: "Стрижка", durationMin: 45, priceRub: 1500 });
  });

  it("отклоняет нулевую длительность, отрицательную цену и пустое название", () => {
    const parsed = serviceInputSchema.safeParse({ name: " ", durationMin: "0", priceRub: "-1" });
    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      const errors = fieldErrorsFrom(parsed.error);
      expect(errors.name).toBeTruthy();
      expect(errors.durationMin).toBeTruthy();
      expect(errors.priceRub).toBeTruthy();
    }
  });
});
