import { z } from "zod";
import { TIME_RE, isValidDateISO } from "./schedule";

/** Возможные статусы приёма. */
export const STATUSES = ["pending", "confirmed", "completed", "cancelled", "no_show"] as const;
export type AppointmentStatus = (typeof STATUSES)[number];
export const statusSchema = z.enum(STATUSES);

/** Активные приёмы — занимают время. Остальные время не занимают. */
export const ACTIVE_STATUSES: readonly AppointmentStatus[] = ["pending", "confirmed"];

export const STATUS_LABELS: Record<AppointmentStatus, string> = {
  pending: "Ждёт подтверждения",
  confirmed: "Подтверждён",
  completed: "Завершён",
  cancelled: "Отменён",
  no_show: "Не пришёл",
};

/** Данные формы «Записать клиента». */
export const appointmentInputSchema = z.object({
  serviceId: z.coerce.number().int().positive("Выберите услугу"),
  date: z.string().refine(isValidDateISO, "Укажите корректную дату"),
  time: z.string().regex(TIME_RE, "Укажите время в формате ЧЧ:ММ"),
  clientName: z.string().trim().min(1, "Укажите имя клиента").max(100, "Слишком длинное имя"),
  clientPhone: z
    .string()
    .trim()
    .max(30, "Слишком длинный номер")
    .regex(/^$|^[+\d][\d\s()\-]{4,29}$/, "Проверьте номер телефона")
    .optional(),
  notes: z.string().trim().max(500, "Слишком длинная заметка").optional(),
});
export type AppointmentInput = z.infer<typeof appointmentInputSchema>;

/** Данные формы услуги. */
export const serviceInputSchema = z.object({
  name: z.string().trim().min(1, "Укажите название услуги").max(100, "Слишком длинное название"),
  durationMin: z.coerce
    .number()
    .int("Длительность — целое число минут")
    .min(5, "Минимум 5 минут")
    .max(600, "Максимум 600 минут"),
  priceRub: z.coerce
    .number()
    .int("Цена — целое число рублей")
    .min(0, "Цена не может быть отрицательной")
    .max(1_000_000, "Слишком большая цена"),
});
export type ServiceInput = z.infer<typeof serviceInputSchema>;

/** Ошибки полей формы в удобном виде: { поле: первое сообщение }. */
export function fieldErrorsFrom(error: z.ZodError): Record<string, string> {
  const result: Record<string, string> = {};
  for (const issue of error.issues) {
    const field = issue.path[0];
    if (typeof field === "string" && !(field in result)) {
      result[field] = issue.message;
    }
  }
  return result;
}
