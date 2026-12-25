"use server";

import { refresh, revalidatePath } from "next/cache";
import {
  createAppointment,
  createService,
  getSettings,
  setAppointmentStatus,
  setServiceActive,
  updateService,
  updateTimezone,
} from "@/lib/appointments";
import { NotFoundError, SlotTakenError } from "@/lib/errors";
import type { FormState } from "@/lib/form-state";
import {
  appointmentInputSchema,
  fieldErrorsFrom,
  serviceInputSchema,
  statusSchema,
} from "@/lib/validation";

function text(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function refreshJournalAndServices() {
  revalidatePath("/");
  revalidatePath("/services");
  refresh();
}

export async function createAppointmentAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = appointmentInputSchema.safeParse({
    serviceId: text(formData, "serviceId"),
    date: text(formData, "date"),
    time: text(formData, "time"),
    clientName: text(formData, "clientName"),
    clientPhone: text(formData, "clientPhone"),
    notes: text(formData, "notes"),
  });
  if (!parsed.success) {
    return {
      ok: false,
      message: "Проверьте, пожалуйста, поля формы",
      errors: fieldErrorsFrom(parsed.error),
    };
  }
  try {
    const { timezone } = await getSettings();
    await createAppointment(parsed.data, timezone);
  } catch (error) {
    if (error instanceof SlotTakenError) {
      return {
        ok: false,
        message: "Это время уже занято другой записью. Выберите, пожалуйста, другое время.",
      };
    }
    if (error instanceof NotFoundError) {
      return { ok: false, message: "Услуга не найдена — обновите страницу и выберите другую." };
    }
    throw error;
  }
  revalidatePath("/");
  refresh();
  return { ok: true, message: "Клиент записан", submittedAt: Date.now() };
}

export async function setStatusAction(
  appointmentId: number,
  status: string,
): Promise<{ ok: boolean; message?: string }> {
  const parsed = statusSchema.safeParse(status);
  if (!parsed.success) return { ok: false, message: "Неизвестный статус" };
  try {
    await setAppointmentStatus(appointmentId, parsed.data);
  } catch (error) {
    if (error instanceof SlotTakenError) {
      return {
        ok: false,
        message: "Нельзя вернуть запись: это время уже занято другой записью.",
      };
    }
    if (error instanceof NotFoundError) return { ok: false, message: "Запись не найдена" };
    throw error;
  }
  revalidatePath("/");
  refresh();
  return { ok: true };
}

export async function createServiceAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = serviceInputSchema.safeParse({
    name: text(formData, "name"),
    durationMin: text(formData, "durationMin"),
    priceRub: text(formData, "priceRub"),
  });
  if (!parsed.success) {
    return {
      ok: false,
      message: "Проверьте, пожалуйста, поля формы",
      errors: fieldErrorsFrom(parsed.error),
    };
  }
  await createService(parsed.data);
  refreshJournalAndServices();
  return { ok: true, message: "Услуга добавлена", submittedAt: Date.now() };
}

export async function updateServiceAction(
  serviceId: number,
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = serviceInputSchema.safeParse({
    name: text(formData, "name"),
    durationMin: text(formData, "durationMin"),
    priceRub: text(formData, "priceRub"),
  });
  if (!parsed.success) {
    return {
      ok: false,
      message: "Проверьте, пожалуйста, поля формы",
      errors: fieldErrorsFrom(parsed.error),
    };
  }
  try {
    await updateService(serviceId, parsed.data);
  } catch (error) {
    if (error instanceof NotFoundError) {
      return { ok: false, message: "Услуга не найдена — обновите страницу." };
    }
    throw error;
  }
  refreshJournalAndServices();
  return { ok: true, message: "Сохранено", submittedAt: Date.now() };
}

export async function toggleServiceAction(serviceId: number, isActive: boolean): Promise<void> {
  try {
    await setServiceActive(serviceId, isActive);
  } catch (error) {
    if (error instanceof NotFoundError) return;
    throw error;
  }
  refreshJournalAndServices();
}

export async function updateTimezoneAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const timezone = text(formData, "timezone").trim();
  try {
    // Проверяем, что браузер/сервер знает такой часовой пояс.
    new Intl.DateTimeFormat("ru-RU", { timeZone: timezone });
  } catch {
    return { ok: false, message: "Неизвестный часовой пояс" };
  }
  await updateTimezone(timezone);
  revalidatePath("/");
  revalidatePath("/settings");
  refresh();
  return { ok: true, message: "Часовой пояс сохранён", submittedAt: Date.now() };
}
