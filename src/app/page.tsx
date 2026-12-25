import { Suspense } from "react";
import { AppointmentActions } from "@/components/appointment-actions";
import { AppointmentForm } from "@/components/appointment-form";
import { DateNav } from "@/components/date-nav";
import { StatusBadge } from "@/components/status-badge";
import { getSettings, listAppointmentsForDay, listServices } from "@/lib/appointments";
import {
  formatDayLong,
  formatDuration,
  formatPrice,
  formatTime,
  isValidDateISO,
  todayISO,
} from "@/lib/schedule";
import type { AppointmentStatus } from "@/lib/validation";

export const metadata = { title: "Журнал" };

async function Journal({ searchParams }: { searchParams: PageProps<"/">["searchParams"] }) {
  const params = await searchParams;
  const rawDate = params.date;
  const date = typeof rawDate === "string" ? rawDate : "";
  const { timezone } = await getSettings();
  const today = todayISO(timezone);
  const dateISO = isValidDateISO(date) ? date : today;

  const [services, appointments] = await Promise.all([
    listServices({ onlyActive: true }),
    listAppointmentsForDay(dateISO, timezone),
  ]);

  const activeCount = appointments.filter(
    (a) => a.status === "pending" || a.status === "confirmed",
  ).length;

  return (
    <div className="space-y-5">
      <DateNav dateISO={dateISO} timeZone={timezone} />

      {appointments.length === 0 ? (
        <div className="rounded-xl border border-dashed border-stone-300 bg-white p-6 text-center text-stone-600">
          На {formatDayLong(dateISO)} записей пока нет. Добавьте первую запись в форме ниже.
        </div>
      ) : (
        <section aria-label="Записи на день" className="space-y-3">
          <p className="text-sm text-stone-600">
            Всего записей: {appointments.length}, из них активных: {activeCount}
          </p>
          <ul className="space-y-3">
            {appointments.map((appointment) => {
              const status = appointment.status as AppointmentStatus;
              const isActive = status === "pending" || status === "confirmed";
              return (
                <li
                  key={appointment.id}
                  className={`rounded-xl border bg-white p-4 shadow-sm ${
                    isActive ? "border-stone-200" : "border-stone-100 opacity-75"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-lg font-semibold text-stone-900">
                        {formatTime(appointment.startsAt, timezone)}–
                        {formatTime(appointment.endsAt, timezone)}
                        <span className="ml-2 font-normal text-stone-600">
                          {appointment.clientName}
                        </span>
                      </p>
                      <p className="mt-0.5 text-sm text-stone-600">
                        {appointment.serviceNameSnapshot} · {formatDuration(appointment.durationMinSnapshot)} ·{" "}
                        {formatPrice(appointment.priceRubSnapshot)}
                      </p>
                      {appointment.clientPhone && (
                        <p className="mt-0.5 text-sm text-stone-600">
                          Телефон:{" "}
                          <a href={`tel:${appointment.clientPhone.replace(/[^\d+]/g, "")}`} className="text-teal-700 underline">
                            {appointment.clientPhone}
                          </a>
                        </p>
                      )}
                      {appointment.notes && (
                        <p className="mt-0.5 text-sm text-stone-500">Заметка: {appointment.notes}</p>
                      )}
                    </div>
                    <StatusBadge status={status} />
                  </div>
                  <div className="mt-3">
                    <AppointmentActions appointmentId={appointment.id} status={status} />
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <AppointmentForm services={services} defaultDate={dateISO} defaultTime="10:00" />
    </div>
  );
}

export default function JournalPage(props: PageProps<"/">) {
  return (
    <Suspense
      fallback={
        <div className="animate-pulse space-y-4" aria-label="Загрузка журнала">
          <div className="h-10 rounded-lg bg-stone-200" />
          <div className="h-32 rounded-xl bg-stone-200" />
        </div>
      }
    >
      <Journal searchParams={props.searchParams} />
    </Suspense>
  );
}
