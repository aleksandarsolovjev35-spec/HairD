import { addDays, addMinutes as addDateMinutes, format, parseISO } from "date-fns";
import { ru } from "date-fns/locale";
import { formatInTimeZone, fromZonedTime } from "date-fns-tz";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function isValidDateISO(value: string): boolean {
  if (!DATE_RE.test(value)) return false;
  const date = parseISO(value);
  return !Number.isNaN(date.getTime()) && format(date, "yyyy-MM-dd") === value;
}

export function addDaysISO(dateISO: string, days: number): string {
  return format(addDays(parseISO(dateISO), days), "yyyy-MM-dd");
}

export function todayISO(timeZone: string): string {
  return formatInTimeZone(new Date(), timeZone, "yyyy-MM-dd");
}

export function zonedToUtc(dateISO: string, time: string, timeZone: string): Date {
  return fromZonedTime(`${dateISO}T${time}:00`, timeZone);
}

export function dayRangeUtc(dateISO: string, timeZone: string) {
  return {
    start: zonedToUtc(dateISO, "00:00", timeZone),
    end: zonedToUtc(addDaysISO(dateISO, 1), "00:00", timeZone),
  };
}

export function addMinutes(date: Date, minutes: number): Date {
  return addDateMinutes(date, minutes);
}

export function formatTime(date: Date, timeZone: string): string {
  return formatInTimeZone(date, timeZone, "HH:mm");
}

export function formatDayLong(dateISO: string): string {
  return format(parseISO(dateISO), "d MMMM, EEEE", { locale: ru });
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} мин`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours} ч ${rest} мин` : `${hours} ч`;
}

export function formatPrice(rub: number): string {
  return `${new Intl.NumberFormat("ru-RU").format(rub)} ₽`;
}
