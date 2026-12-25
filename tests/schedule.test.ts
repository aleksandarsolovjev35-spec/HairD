import { describe, expect, it } from "vitest";
import {
  addDaysISO,
  addMinutes,
  dayRangeUtc,
  formatDateISO,
  formatDuration,
  formatPrice,
  formatTime,
  isValidDateISO,
  overlaps,
  zonedToUtc,
} from "@/lib/schedule";

describe("даты и время", () => {
  it("проверяет корректность даты ГГГГ-ММ-ДД", () => {
    expect(isValidDateISO("2026-12-17")).toBe(true);
    expect(isValidDateISO("2026-02-29")).toBe(false); // 2026 — не високосный
    expect(isValidDateISO("2024-02-29")).toBe(true);
    expect(isValidDateISO("2026-13-01")).toBe(false);
    expect(isValidDateISO("17.12.2026")).toBe(false);
    expect(isValidDateISO("")).toBe(false);
  });

  it("прибавляет дни через границу месяца и года", () => {
    expect(addDaysISO("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDaysISO("2026-03-01", -1)).toBe("2026-02-28");
  });

  it("переводит местное время мастера в UTC", () => {
    // Москва — UTC+3 круглый год.
    const utc = zonedToUtc("2026-12-17", "10:00", "Europe/Moscow");
    expect(utc.toISOString()).toBe("2026-12-17T07:00:00.000Z");
  });

  it("учитывает летнее время в часовых поясах, где оно есть", () => {
    // Берлин: зимой UTC+1, летом UTC+2.
    expect(zonedToUtc("2026-01-15", "10:00", "Europe/Berlin").toISOString()).toBe(
      "2026-01-15T09:00:00.000Z",
    );
    expect(zonedToUtc("2026-07-15", "10:00", "Europe/Berlin").toISOString()).toBe(
      "2026-07-15T08:00:00.000Z",
    );
  });

  it("границы дня в UTC охватывают ровно сутки мастера", () => {
    const { start, end } = dayRangeUtc("2026-12-17", "Europe/Moscow");
    expect(start.toISOString()).toBe("2026-12-16T21:00:00.000Z");
    expect(end.toISOString()).toBe("2026-12-17T21:00:00.000Z");
  });

  it("форматирует время и дату в часовом поясе мастера", () => {
    const moment = new Date("2026-12-17T07:30:00.000Z");
    expect(formatTime(moment, "Europe/Moscow")).toBe("10:30");
    expect(formatDateISO(moment, "Europe/Moscow")).toBe("2026-12-17");
    // В Нью-Йорке это ещё предыдущий день.
    expect(formatDateISO(moment, "America/New_York")).toBe("2026-12-17");
    expect(formatTime(new Date("2026-12-17T03:30:00.000Z"), "America/New_York")).toBe("22:30");
  });

  it("прибавляет минуты к моменту времени", () => {
    const start = new Date("2026-12-17T07:00:00.000Z");
    expect(addMinutes(start, 45).toISOString()).toBe("2026-12-17T07:45:00.000Z");
  });
});

describe("пересечение интервалов [начало, конец)", () => {
  const t = (time: string) => new Date(`2026-12-17T${time}:00.000Z`);

  it("вплотную идущие записи не пересекаются", () => {
    expect(overlaps(t("10:00"), t("11:00"), t("11:00"), t("12:00"))).toBe(false);
  });

  it("пересекающиеся записи обнаруживаются", () => {
    expect(overlaps(t("10:00"), t("11:00"), t("10:30"), t("11:30"))).toBe(true);
    expect(overlaps(t("10:00"), t("11:00"), t("09:00"), t("10:01"))).toBe(true);
    // Одна запись целиком внутри другой.
    expect(overlaps(t("10:00"), t("12:00"), t("10:30"), t("11:00"))).toBe(true);
  });
});

describe("форматирование для человека", () => {
  it("длительность", () => {
    expect(formatDuration(45)).toBe("45 мин");
    expect(formatDuration(60)).toBe("1 ч");
    expect(formatDuration(90)).toBe("1 ч 30 мин");
    expect(formatDuration(120)).toBe("2 ч");
  });

  it("цена", () => {
    expect(formatPrice(1500).replace(/\s/g, " ")).toBe("1 500 ₽");
    expect(formatPrice(0).replace(/\s/g, " ")).toBe("0 ₽");
  });
});
