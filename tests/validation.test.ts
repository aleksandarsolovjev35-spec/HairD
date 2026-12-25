import { describe, expect, it } from "vitest";
import { appointmentInputSchema, serviceInputSchema } from "@/lib/validation";

const validAppointment = {
  serviceId: "1",
  date: "2026-12-17",
  time: "10:00",
  clientName: "  Анна  ",
  clientPhone: "+7 999 123-45-67",
  notes: "",
};

describe("валидация записи", () => {
  it("принимает данные и очищает поля", () => {
    const result = appointmentInputSchema.parse(validAppointment);
    expect(result.serviceId).toBe(1);
    expect(result.clientName).toBe("Анна");
  });

  it("разрешает пустой телефон и заметку", () => {
    const result = appointmentInputSchema.parse({
      serviceId: "2",
      date: "2026-12-17",
      time: "09:30",
      clientName: "Иван",
    });
    expect(result.clientPhone).toBeUndefined();
    expect(result.notes).toBeUndefined();
  });

  it("отклоняет пустое имя", () => {
    const result = appointmentInputSchema.safeParse({ ...validAppointment, clientName: " " });
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error.issues[0]?.message).toBe("Укажите имя клиента");
  });

  it("отклоняет неправильные время, дату и телефон", () => {
    const result = appointmentInputSchema.safeParse({
      ...validAppointment,
      time: "25:00",
      date: "2026-02-31",
      clientPhone: "abc",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      const messages = result.error.issues.map((issue) => issue.message).join(" ");
      expect(messages).toContain("ЧЧ:ММ");
      expect(messages).toContain("дату");
      expect(messages).toContain("телефон");
    }
  });

  it("проверяет границы времени", () => {
    expect(appointmentInputSchema.safeParse({ ...validAppointment, time: "00:00" }).success).toBe(true);
    expect(appointmentInputSchema.safeParse({ ...validAppointment, time: "23:59" }).success).toBe(true);
    expect(appointmentInputSchema.safeParse({ ...validAppointment, time: "24:00" }).success).toBe(false);
  });
});

describe("валидация услуги", () => {
  it("принимает корректные данные", () => {
    expect(serviceInputSchema.parse({ name: " Стрижка ", durationMin: "45", priceRub: "1500" })).toEqual({
      name: "Стрижка",
      durationMin: 45,
      priceRub: 1500,
    });
  });

  it("отклоняет пустое название и неправильные числа", () => {
    const result = serviceInputSchema.safeParse({ name: " ", durationMin: "0", priceRub: "-1" });
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error.issues).toHaveLength(3);
  });
});
