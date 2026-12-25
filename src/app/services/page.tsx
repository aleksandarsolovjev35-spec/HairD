import { connection } from "next/server";
import { createServiceAction, toggleServiceAction, updateServiceAction } from "@/app/actions";
import { listServices, type ServiceRow } from "@/lib/appointments";
import { formatDuration, formatPrice } from "@/lib/schedule";

export const metadata = { title: "Услуги" };

function ServiceForm({ service }: { service?: ServiceRow }) {
  return (
    <form action={service ? updateServiceAction : createServiceAction} className="space-y-3">
      {service && <input type="hidden" name="id" value={service.id} />}
      <label className="block">
        <span className="label">Название</span>
        <input name="name" className="field" defaultValue={service?.name} required />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label>
          <span className="label">Длительность, мин</span>
          <input name="durationMin" type="number" min={5} max={600} step={5} className="field" defaultValue={service?.durationMin} required />
        </label>
        <label>
          <span className="label">Цена, ₽</span>
          <input name="priceRub" type="number" min={0} step={50} className="field" defaultValue={service?.priceRub} required />
        </label>
      </div>
      <button className="btn primary">{service ? "Сохранить" : "Добавить услугу"}</button>
    </form>
  );
}

export default async function ServicesPage({ searchParams }: PageProps<"/services">) {
  await connection();
  const params = await searchParams;
  const services = await listServices();
  const error = typeof params.error === "string" ? params.error : "";

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-semibold">Услуги</h1>
      {error && <p className="error" role="alert">{error}</p>}
      {services.length === 0 ? <p className="card">Услуг пока нет.</p> : (
        <ul className="space-y-3">
          {services.map((service) => (
            <li className="card" key={service.id}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-semibold">{service.name} {!service.isActive && <span className="badge">скрыта</span>}</p>
                  <p className="muted">{formatDuration(service.durationMin)} · {formatPrice(service.priceRub)}</p>
                </div>
                <form action={toggleServiceAction}>
                  <input type="hidden" name="id" value={service.id} />
                  <input type="hidden" name="active" value={String(!service.isActive)} />
                  <button className="btn secondary">{service.isActive ? "Скрыть из записи" : "Вернуть в запись"}</button>
                </form>
              </div>
              <details className="mt-3">
                <summary className="cursor-pointer text-teal-700">Изменить</summary>
                <div className="mt-3 border-t border-stone-200 pt-3"><ServiceForm service={service} /></div>
              </details>
            </li>
          ))}
        </ul>
      )}
      <section className="card">
        <h2 className="mb-3 text-lg font-semibold">Добавить услугу</h2>
        <ServiceForm />
      </section>
    </div>
  );
}
