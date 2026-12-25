import { describe, expect, it } from "vitest";
import {
  addDaysISO,
  addMinutes,
  dayRangeUtc,
  formatDuration,
  formatPrice,
  formatTime,
  isValidDateISO,
  zonedToUtc,
} from "@/lib/schedule";

describe("даты и время", () => {
  it("проверяет существующие даты", () => {
    expect(isValidDateISO("2026-12-17")).toBe(true);
    expect(isValidDateISO("2026-02-29")).toBe(false);
    expect(isValidDateISO("2024-02-29")).toBe(true);
    expect(isValidDateISO("17.12.2026")).toBe(false);
  });

  it("прибавляет дни через границу месяца", () => {
    expect(addDaysISO("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDaysISO("2026-03-01", -1)).toBe("2026-02-28");
  });

  it("переводит московское время в UTC", () => {
    expect(zonedToUtc("2026-12-17", "10:00", "Europe/Moscow").toISOString()).toBe("2026-12-17T07:00:00.000Z");
  });

  it("учитывает летнее время", () => {
    expect(zonedToUtc("2026-01-15", "10:00", "Europe/Berlin").toISOString()).toBe("2026-01-15T09:00:00.000Z");
    expect(zonedToUtc("2026-07-15", "10:00", "Europe/Berlin").toISOString()).toBe("2026-07-15T08:00:00.000Z");
  });

  it("находит границы дня мастера", () => {
    const { start, end } = dayRangeUtc("2026-12-17", "Europe/Moscow");
    expect(start.toISOString()).toBe("2026-12-16T21:00:00.000Z");
    expect(end.toISOString()).toBe("2026-12-17T21:00:00.000Z");
  });

  it("форматирует время в другом часовом поясе", () => {
    expect(formatTime(new Date("2026-12-17T07:30:00.000Z"), "Europe/Moscow")).toBe("10:30");
    expect(formatTime(new Date("2026-12-17T03:30:00.000Z"), "America/New_York")).toBe("22:30");
  });

  it("прибавляет минуты", () => {
    expect(addMinutes(new Date("2026-12-17T07:00:00.000Z"), 45).toISOString()).toBe("2026-12-17T07:45:00.000Z");
  });

  it("форматирует длительность и цену", () => {
    expect(formatDuration(45)).toBe("45 мин");
    expect(formatDuration(90)).toBe("1 ч 30 мин");
    expect(formatPrice(1500).replace(/\s/g, " ")).toBe("1 500 ₽");
  });
});
