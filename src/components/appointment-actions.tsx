"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { setStatusAction } from "@/app/actions";
import type { AppointmentStatus } from "@/lib/validation";

type Props = { appointmentId: number; status: AppointmentStatus };

/**
 * Кнопки смены статуса записи.
 * Отмена и «не пришёл» освобождают время; вернуть запись можно,
 * только если это время ещё свободно (следит ограничение в базе).
 */
export function AppointmentActions({ appointmentId, status }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function change(next: AppointmentStatus) {
    setError(null);
    startTransition(async () => {
      const result = await setStatusAction(appointmentId, next);
      if (!result.ok) {
        setError(result.message ?? "Не удалось изменить статус");
        // Если вернуть запись не вышло, журнал мог устареть — обновляем.
        router.refresh();
      }
    });
  }

  const action = (label: string, next: AppointmentStatus, className: string) => (
    <button
      type="button"
      disabled={isPending}
      onClick={() => change(next)}
      className={`min-h-9 rounded-lg px-3 text-sm font-medium transition disabled:opacity-60 ${className}`}
    >
      {label}
    </button>
  );

  return (
    <div className="flex flex-col items-start gap-1">
      <div className="flex flex-wrap gap-2">
        {(status === "pending" || status === "confirmed") && (
          <>
            {status === "pending" &&
              action("Подтвердить", "confirmed", "bg-teal-700 text-white hover:bg-teal-800")}
            {action("Завершить", "completed", "bg-stone-200 text-stone-800 hover:bg-stone-300")}
            {action("Не пришёл", "no_show", "bg-stone-100 text-stone-700 hover:bg-stone-200")}
            {action("Отменить", "cancelled", "bg-red-50 text-red-700 hover:bg-red-100")}
          </>
        )}
        {(status === "cancelled" || status === "no_show") &&
          action("Вернуть запись", "confirmed", "bg-teal-700 text-white hover:bg-teal-800")}
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
