"use client";

import { useTransition } from "react";
import { toggleServiceAction } from "@/app/actions";

/** Кнопка «Скрыть из записи» / «Вернуть в запись» для услуги. */
export function ServiceToggle({ serviceId, isActive }: { serviceId: number; isActive: boolean }) {
  const [isPending, startTransition] = useTransition();
  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() => startTransition(() => toggleServiceAction(serviceId, !isActive))}
      className="btn-secondary min-h-9 px-3 text-sm"
    >
      {isPending ? "…" : isActive ? "Скрыть из записи" : "Вернуть в запись"}
    </button>
  );
}
