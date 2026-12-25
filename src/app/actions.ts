"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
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
import { appointmentInputSchema, serviceInputSchema, statusSchema } from "@/lib/validation";

function text(form: FormData, name: string): string {
  const value = form.get(name);
  return typeof value === "string" ? value : "";
}

function go(path: string, values: Record<string, string> = {}): never {
  const query = new URLSearchParams(values).toString();
  redirect(query ? `${path}?${query}` : path);
}

function validationMessage(error: { issues: { message: string }[] }): string {
  return error.issues[0]?.message ?? "Проверьте, пожалуйста, поля формы";
}

export async function createAppointmentAction(form: FormData): Promise<void> {
  const date = text(form, "date");
  const parsed = appointmentInputSchema.safeParse({
    serviceId: text(form, "serviceId"),
    date,
    time: text(form, "time"),
    clientName: text(form, "clientName"),
    clientPhone: text(form, "clientPhone"),
    notes: text(form, "notes"),
  });
  if (!parsed.success) go("/", { date, error: validationMessage(parsed.error) });

  try {
    const { timezone } = await getSettings();
    await createAppointment(parsed.data, timezone);
  } catch (error) {
    if (error instanceof SlotTakenError) {
      go("/", { date, error: "Это время уже занято. Выберите другое время." });
    }
    if (error instanceof NotFoundError) go("/", { date, error: "Выберите другую услугу." });
    throw error;
  }

  revalidatePath("/");
  go("/", { date: parsed.data.date });
}

export async function setStatusAction(form: FormData): Promise<void> {
  const date = text(form, "date");
  const id = Number(text(form, "id"));
  const parsed = statusSchema.safeParse(text(form, "status"));
  if (!Number.isInteger(id) || !parsed.success) {
    go("/", { date, error: "Неизвестная запись или статус" });
  }

  try {
    await setAppointmentStatus(id, parsed.data);
  } catch (error) {
    if (error instanceof SlotTakenError) go("/", { date, error: "Это время уже занято." });
    if (error instanceof NotFoundError) go("/", { date, error: "Запись не найдена." });
    throw error;
  }

  revalidatePath("/");
  go("/", { date });
}

export async function createServiceAction(form: FormData): Promise<void> {
  const parsed = serviceInputSchema.safeParse({
    name: text(form, "name"),
    durationMin: text(form, "durationMin"),
    priceRub: text(form, "priceRub"),
  });
  if (!parsed.success) go("/services", { error: validationMessage(parsed.error) });

  await createService(parsed.data);
  revalidatePath("/");
  revalidatePath("/services");
  go("/services");
}

export async function updateServiceAction(form: FormData): Promise<void> {
  const parsed = serviceInputSchema.safeParse({
    name: text(form, "name"),
    durationMin: text(form, "durationMin"),
    priceRub: text(form, "priceRub"),
  });
  if (!parsed.success) go("/services", { error: validationMessage(parsed.error) });

  const id = Number(text(form, "id"));
  if (!Number.isInteger(id)) go("/services", { error: "Услуга не найдена." });

  try {
    await updateService(id, parsed.data);
  } catch (error) {
    if (error instanceof NotFoundError) go("/services", { error: "Услуга не найдена." });
    throw error;
  }

  revalidatePath("/");
  revalidatePath("/services");
  go("/services");
}

export async function toggleServiceAction(form: FormData): Promise<void> {
  const id = Number(text(form, "id"));
  if (!Number.isInteger(id)) go("/services", { error: "Услуга не найдена." });

  try {
    await setServiceActive(id, text(form, "active") === "true");
  } catch (error) {
    if (error instanceof NotFoundError) go("/services", { error: "Услуга не найдена." });
    throw error;
  }

  revalidatePath("/");
  revalidatePath("/services");
  go("/services");
}

export async function updateTimezoneAction(form: FormData): Promise<void> {
  const timezone = text(form, "timezone").trim();
  try {
    new Intl.DateTimeFormat("ru-RU", { timeZone: timezone });
  } catch {
    go("/settings", { error: "Неизвестный часовой пояс" });
  }

  await updateTimezone(timezone);
  revalidatePath("/");
  revalidatePath("/settings");
  go("/settings");
}
