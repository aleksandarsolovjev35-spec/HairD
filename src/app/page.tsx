import Link from "next/link";
import { connection } from "next/server";
import { createAppointmentAction, setStatusAction } from "@/app/actions";
import { getSettings, listAppointmentsForDay, listServices } from "@/lib/appointments";
import {
  addDaysISO,
  formatDayLong,
  formatDuration,
  formatPrice,
  formatTime,
  isValidDateISO,
  todayISO,
} from "@/lib/schedule";
import { STATUS_LABELS, type AppointmentStatus } from "@/lib/validation";

function StatusForm({
  id,
  date,
  status,
  label,
  className,
}: {
  id: number;
  date: string;
  status: AppointmentStatus;
  label: string;
  className: string;
}) {
  return (
    <form action={setStatusAction}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="date" value={date} />
      <input type="hidden" name="status" value={status} />
      <button className={`btn ${className}`}>{label}</button>
    </form>
  );
}

export default async function JournalPage({ searchParams }: PageProps<"/">) {
  await connection();
  const params = await searchParams;
  const { timezone } = await getSettings();
  const requestedDate = typeof params.date === "string" ? params.date : "";
  const date = isValidDateISO(requestedDate) ? requestedDate : todayISO(timezone);
  const error = typeof params.error === "string" ? params.error : "";
  const [services, appointments] = await Promise.all([
    listServices({ onlyActive: true }),
    listAppointmentsForDay(date, timezone),
  ]);
  const today = todayISO(timezone);

  return (
    <div className="stack">
      <div className="date-nav">
        <Link className="btn secondary" href={`/?date=${addDaysISO(date, -1)}`} aria-label="Предыдущий день">←</Link>
        <div className="date-title">
          <h1>{formatDayLong(date)}</h1>
          {date === today && <p className="muted">Сегодня</p>}
        </div>
        <div className="actions">
          {date !== today && <Link className="btn secondary" href="/">Сегодня</Link>}
          <Link className="btn secondary" href={`/?date=${addDaysISO(date, 1)}`} aria-label="Следующий день">→</Link>
        </div>
      </div>

      {error && <p className="error" role="alert">{error}</p>}

      {appointments.length === 0 ? (
        <p className="card muted">На этот день записей пока нет.</p>
      ) : (
        <div className="appointment-list">
          {appointments.map((appointment) => {
            const status = appointment.status as AppointmentStatus;
            const active = status === "pending" || status === "confirmed";
            return (
              <article className="card" key={appointment.id}>
                <div className="row between">
                  <div>
                    <p className="appointment-title">
                      {formatTime(appointment.startsAt, timezone)}–{formatTime(appointment.endsAt, timezone)} · {appointment.clientName}
                    </p>
                    <p className="muted">
                      {appointment.serviceNameSnapshot} · {formatDuration(appointment.durationMinSnapshot)} · {formatPrice(appointment.priceRubSnapshot)}
                    </p>
                    {appointment.clientPhone && <p className="muted">Телефон: {appointment.clientPhone}</p>}
                    {appointment.notes && <p className="muted">Заметка: {appointment.notes}</p>}
                  </div>
                  <span className="badge">{STATUS_LABELS[status]}</span>
                </div>
                <div className="actions">
                  {active && status === "pending" && <StatusForm id={appointment.id} date={date} status="confirmed" label="Подтвердить" className="primary" />}
                  {active && <StatusForm id={appointment.id} date={date} status="completed" label="Завершить" className="secondary" />}
                  {active && <StatusForm id={appointment.id} date={date} status="no_show" label="Не пришёл" className="secondary" />}
                  {active && <StatusForm id={appointment.id} date={date} status="cancelled" label="Отменить" className="danger" />}
                  {(status === "cancelled" || status === "no_show") && <StatusForm id={appointment.id} date={date} status="confirmed" label="Вернуть запись" className="primary" />}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <form action={createAppointmentAction} className="card form">
        <h2>Записать клиента</h2>
        {services.length === 0 ? (
          <p className="muted">Сначала добавьте услугу в разделе <Link href="/services">«Услуги»</Link>.</p>
        ) : (
          <>
            <div className="form-grid">
              <label className="field-label wide">
                <span className="label">Услуга</span>
                <select name="serviceId" className="field" required>
                  {services.map((service) => (
                    <option key={service.id} value={service.id}>{service.name} — {service.durationMin} мин</option>
                  ))}
                </select>
              </label>
              <label className="field-label">
                <span className="label">Дата</span>
                <input name="date" type="date" className="field" defaultValue={date} required />
              </label>
              <label className="field-label">
                <span className="label">Время</span>
                <input name="time" type="time" className="field" defaultValue="10:00" required />
              </label>
              <label className="field-label">
                <span className="label">Имя клиента</span>
                <input name="clientName" className="field" required />
              </label>
              <label className="field-label">
                <span className="label">Телефон (необязательно)</span>
                <input name="clientPhone" type="tel" className="field" />
              </label>
              <label className="field-label wide">
                <span className="label">Заметка (необязательно)</span>
                <input name="notes" className="field" />
              </label>
            </div>
            <button className="btn primary" type="submit">Записать</button>
          </>
        )}
      </form>
    </div>
  );
}
