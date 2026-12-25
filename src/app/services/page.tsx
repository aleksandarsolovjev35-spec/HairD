import { Suspense } from "react";
import { ServiceForm } from "@/components/service-form";
import { ServiceToggle } from "@/components/service-toggle";
import { listServices } from "@/lib/appointments";
import { formatDuration, formatPrice } from "@/lib/schedule";

export const metadata = { title: "Услуги" };

async function ServicesList() {
  const services = await listServices();

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-semibold text-stone-900">Услуги</h1>

      {services.length === 0 ? (
        <p className="rounded-xl border border-dashed border-stone-300 bg-white p-6 text-center text-stone-600">
          Услуг пока нет. Добавьте первую — например, «Стрижка, 45 минут, 1500 ₽».
        </p>
      ) : (
        <ul className="space-y-3">
          {services.map((service) => (
            <li
              key={service.id}
              className={`rounded-xl border bg-white p-4 shadow-sm ${
                service.isActive ? "border-stone-200" : "border-stone-100 opacity-75"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-base font-semibold text-stone-900">
                    {service.name}
                    {!service.isActive && (
                      <span className="ml-2 rounded-full bg-stone-200 px-2 py-0.5 text-xs font-medium text-stone-600">
                        скрыта из записи
                      </span>
                    )}
                  </p>
                  <p className="mt-0.5 text-sm text-stone-600">
                    {formatDuration(service.durationMin)} · {formatPrice(service.priceRub)}
                  </p>
                </div>
                <ServiceToggle serviceId={service.id} isActive={service.isActive} />
              </div>
              <details className="mt-3">
                <summary className="cursor-pointer text-sm font-medium text-teal-700">
                  Изменить
                </summary>
                <div className="mt-3 border-t border-stone-100 pt-3">
                  <ServiceForm
                    mode="edit"
                    serviceId={service.id}
                    defaults={{
                      name: service.name,
                      durationMin: service.durationMin,
                      priceRub: service.priceRub,
                    }}
                  />
                </div>
              </details>
            </li>
          ))}
        </ul>
      )}

      <section className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
        <h2 className="text-lg font-semibold text-stone-900">Добавить услугу</h2>
        <div className="mt-3">
          <ServiceForm mode="create" />
        </div>
      </section>
    </div>
  );
}

export default function ServicesPage() {
  return (
    <Suspense
      fallback={
        <div className="animate-pulse space-y-4" aria-label="Загрузка услуг">
          <div className="h-8 w-40 rounded bg-stone-200" />
          <div className="h-24 rounded-xl bg-stone-200" />
        </div>
      }
    >
      <ServicesList />
    </Suspense>
  );
}
