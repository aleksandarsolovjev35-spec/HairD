import { connection } from "next/server";
import { createServiceAction, toggleServiceAction, updateServiceAction } from "@/app/actions";
import { listServices, type Service } from "@/lib/appointments";
import { formatDuration, formatPrice } from "@/lib/schedule";

export const metadata = { title: "Услуги" };

function ServiceForm({ service }: { service?: Service }) {
  return (
    <form action={service ? updateServiceAction : createServiceAction} className="form">
      {service && <input type="hidden" name="id" value={service.id} />}
      <label className="field-label">
        <span className="label">Название</span>
        <input name="name" className="field" defaultValue={service?.name} required />
      </label>
      <div className="form-grid">
        <label className="field-label">
          <span className="label">Длительность, мин</span>
          <input name="durationMin" type="number" min={5} max={600} step={5} className="field" defaultValue={service?.durationMin} required />
        </label>
        <label className="field-label">
          <span className="label">Цена, ₽</span>
          <input name="priceRub" type="number" min={0} step={50} className="field" defaultValue={service?.priceRub} required />
        </label>
      </div>
      <button className="btn primary" type="submit">{service ? "Сохранить" : "Добавить услугу"}</button>
    </form>
  );
}

export default async function ServicesPage({ searchParams }: PageProps<"/services">) {
  await connection();
  const params = await searchParams;
  const services = await listServices();
  const error = typeof params.error === "string" ? params.error : "";

  return (
    <div className="stack">
      <h1>Услуги</h1>
      {error && <p className="error" role="alert">{error}</p>}
      {services.length === 0 ? (
        <p className="card muted">Услуг пока нет.</p>
      ) : (
        <div className="appointment-list">
          {services.map((service) => (
            <article className="card" key={service.id}>
              <div className="row between">
                <div>
                  <p className="appointment-title">
                    {service.name} {!service.isActive && <span className="badge">скрыта</span>}
                  </p>
                  <p className="muted">{formatDuration(service.durationMin)} · {formatPrice(service.priceRub)}</p>
                </div>
                <form action={toggleServiceAction}>
                  <input type="hidden" name="id" value={service.id} />
                  <input type="hidden" name="active" value={String(!service.isActive)} />
                  <button className="btn secondary" type="submit">{service.isActive ? "Скрыть из записи" : "Вернуть в запись"}</button>
                </form>
              </div>
              <details className="edit">
                <summary>Изменить</summary>
                <div className="edit-form"><ServiceForm service={service} /></div>
              </details>
            </article>
          ))}
        </div>
      )}
      <section className="card">
        <h2>Добавить услугу</h2>
        <ServiceForm />
      </section>
    </div>
  );
}
