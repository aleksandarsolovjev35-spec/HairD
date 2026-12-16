import Link from "next/link";
import { addDaysISO, formatDayLong, todayISO } from "@/lib/schedule";

/** Перелистывание дней в журнале: ← день → и кнопка «Сегодня». */
export function DateNav({ dateISO, timeZone }: { dateISO: string; timeZone: string }) {
  const today = todayISO(timeZone);
  const prev = addDaysISO(dateISO, -1);
  const next = addDaysISO(dateISO, 1);
  const linkClass =
    "inline-flex min-h-11 items-center justify-center rounded-lg border border-stone-300 bg-white px-4 text-base font-medium text-stone-700 transition hover:bg-stone-100";

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <Link href={`/?date=${prev}`} className={linkClass} aria-label="Предыдущий день">
        ← {formatDayLong(prev).split(",")[0]}
      </Link>
      <div className="text-center">
        <h1 className="text-xl font-semibold text-stone-900">{formatDayLong(dateISO)}</h1>
        {dateISO === today && <p className="text-sm text-teal-700">Сегодня</p>}
      </div>
      <div className="flex items-center gap-2">
        {dateISO !== today && (
          <Link href="/" className={linkClass}>
            Сегодня
          </Link>
        )}
        <Link href={`/?date=${next}`} className={linkClass} aria-label="Следующий день">
          {formatDayLong(next).split(",")[0]} →
        </Link>
      </div>
    </div>
  );
}
