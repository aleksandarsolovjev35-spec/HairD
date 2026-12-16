import { Suspense } from "react";
import { TimezoneForm } from "@/components/timezone-form";
import { getSettings } from "@/lib/appointments";

export const metadata = { title: "Настройки" };

async function SettingsContent() {
  const { timezone } = await getSettings();
  return (
    <div className="space-y-5">
      <h1 className="text-xl font-semibold text-stone-900">Настройки</h1>
      <section className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
        <TimezoneForm current={timezone} />
      </section>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <Suspense
      fallback={
        <div className="animate-pulse space-y-4" aria-label="Загрузка настроек">
          <div className="h-8 w-40 rounded bg-stone-200" />
          <div className="h-24 rounded-xl bg-stone-200" />
        </div>
      }
    >
      <SettingsContent />
    </Suspense>
  );
}
