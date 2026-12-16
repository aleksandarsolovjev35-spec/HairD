import { addDays, addMinutes as dfAddMinutes, format, parseISO } from "date-fns";
import { ru } from "date-fns/locale";
import { formatInTimeZone, fromZonedTime } from "date-fns-tz";

/** Дата в формате ГГГГ-ММ-ДД. */
export const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
/** Время в формате ЧЧ:ММ (24 часа). */
export const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Проверяет, что строка — реально существующая дата ГГГГ-ММ-ДД. */
export function isValidDateISO(value: string): boolean {
  if (!DATE_RE.test(value)) return false;
  const date = parseISO(value);
  if (Number.isNaN(date.getTime())) return false;
  // Отсекает «31 февраля»: при разборе такая дата превращается в другую.
  return format(date, "yyyy-MM-dd") === value;
}

/** Прибавляет дни к дате ГГГГ-ММ-ДД. */
export function addDaysISO(dateISO: string, days: number): string {
  return format(addDays(parseISO(dateISO), days), "yyyy-MM-dd");
}

/** Сегодняшняя дата в часовом поясе мастера. */
export function todayISO(timeZone: string): string {
  return formatInTimeZone(new Date(), timeZone, "yyyy-MM-dd");
}

/** Местное время мастера (дата + ЧЧ:ММ) переводит в момент времени UTC. */
export function zonedToUtc(dateISO: string, timeHHMM: string, timeZone: string): Date {
  return fromZonedTime(`${dateISO}T${timeHHMM}:00`, timeZone);
}

/** Границы дня [начало, следующий день) в UTC для запросов к базе. */
export function dayRangeUtc(dateISO: string, timeZone: string): { start: Date; end: Date } {
  return {
    start: zonedToUtc(dateISO, "00:00", timeZone),
    end: zonedToUtc(addDaysISO(dateISO, 1), "00:00", timeZone),
  };
}

/** Прибавляет минуты к моменту времени. */
export function addMinutes(date: Date, minutes: number): Date {
  return dfAddMinutes(date, minutes);
}

/**
 * Пересекаются ли два интервала [начало, конец).
 * Записи 10:00–11:00 и 11:00–12:00 НЕ пересекаются — это нормально.
 */
export function overlaps(aStart: Date, aEnd: Date, bStart: Date, bEnd: Date): boolean {
  return aStart < bEnd && bStart < aEnd;
}

/** Время в часовом поясе мастера: ЧЧ:ММ. */
export function formatTime(date: Date, timeZone: string): string {
  return formatInTimeZone(date, timeZone, "HH:mm");
}

/** Дата в часовом поясе мастера: ГГГГ-ММ-ДД. */
export function formatDateISO(date: Date, timeZone: string): string {
  return formatInTimeZone(date, timeZone, "yyyy-MM-dd");
}

/** Заголовок дня для человека: «17 декабря, вторник». */
export function formatDayLong(dateISO: string): string {
  return format(parseISO(dateISO), "d MMMM, EEEE", { locale: ru });
}

/** Длительность для человека: «45 мин», «1 ч 30 мин». */
export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} мин`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest === 0 ? `${hours} ч` : `${hours} ч ${rest} мин`;
}

/** Цена для человека: «1 500 ₽». */
export function formatPrice(rub: number): string {
  return `${new Intl.NumberFormat("ru-RU").format(rub)} ₽`;
}
