"use client";

import { startTransition, useActionState, useEffect, useRef } from "react";
import { createAppointmentAction } from "@/app/actions";
import { initialFormState } from "@/lib/form-state";

type ServiceOption = {
  id: number;
  name: string;
  durationMin: number;
  priceRub: number;
};

type Props = {
  services: ServiceOption[];
  defaultDate: string;
  defaultTime: string;
};

/** Форма «Записать клиента» в журнале мастера. */
export function AppointmentForm({ services, defaultDate, defaultTime }: Props) {
  const [state, formAction, isPending] = useActionState(createAppointmentAction, initialFormState);
  const formRef = useRef<HTMLFormElement>(null);
  const lastSubmittedAt = useRef<number | undefined>(undefined);

  // После успешной записи очищаем поля и возвращаем дату/время по умолчанию,
  // чтобы можно было сразу записать следующего клиента.
  useEffect(() => {
    if (state.ok && state.submittedAt !== lastSubmittedAt.current) {
      lastSubmittedAt.current = state.submittedAt;
      formRef.current?.reset();
    }
  }, [state.ok, state.submittedAt]);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => {
      formAction(formData);
    });
  }

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm"
    >
      <h2 className="text-lg font-semibold text-stone-900">Записать клиента</h2>
      {services.length === 0 ? (
        <p className="mt-2 text-sm text-stone-600">
          Сначала добавьте хотя бы одну услугу в разделе «Услуги».
        </p>
      ) : (
        <>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="serviceId" className="label">
                Услуга
              </label>
              <select id="serviceId" name="serviceId" className="field" required>
                {services.map((service) => (
                  <option key={service.id} value={service.id}>
                    {service.name} — {service.durationMin} мин
                  </option>
                ))}
              </select>
              {state.errors?.serviceId && <p className="error-text">{state.errors.serviceId}</p>}
            </div>

            <div>
              <label htmlFor="date" className="label">
                Дата
              </label>
              <input id="date" name="date" type="date" className="field" defaultValue={defaultDate} required />
              {state.errors?.date && <p className="error-text">{state.errors.date}</p>}
            </div>

            <div>
              <label htmlFor="time" className="label">
                Время начала
              </label>
              <input id="time" name="time" type="time" className="field" defaultValue={defaultTime} required />
              {state.errors?.time && <p className="error-text">{state.errors.time}</p>}
            </div>

            <div>
              <label htmlFor="clientName" className="label">
                Имя клиента
              </label>
              <input
                id="clientName"
                name="clientName"
                type="text"
                className="field"
                autoComplete="off"
                placeholder="Например, Анна"
                required
              />
              {state.errors?.clientName && <p className="error-text">{state.errors.clientName}</p>}
            </div>

            <div>
              <label htmlFor="clientPhone" className="label">
                Телефон <span className="font-normal text-stone-400">(необязательно)</span>
              </label>
              <input
                id="clientPhone"
                name="clientPhone"
                type="tel"
                inputMode="tel"
                className="field"
                autoComplete="off"
                placeholder="+7 999 123-45-67"
              />
              {state.errors?.clientPhone && <p className="error-text">{state.errors.clientPhone}</p>}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="notes" className="label">
                Заметка <span className="font-normal text-stone-400">(необязательно)</span>
              </label>
              <input
                id="notes"
                name="notes"
                type="text"
                className="field"
                autoComplete="off"
                placeholder="Например, «покороче сзади»"
              />
              {state.errors?.notes && <p className="error-text">{state.errors.notes}</p>}
            </div>
          </div>

          {state.message && (
            <p
              role="status"
              className={`mt-3 rounded-lg px-3 py-2 text-sm ${
                state.ok ? "bg-teal-50 text-teal-800" : "bg-red-50 text-red-700"
              }`}
            >
              {state.message}
            </p>
          )}

          <button type="submit" disabled={isPending} className="btn-primary mt-4 w-full sm:w-auto">
            {isPending ? "Записываем…" : "Записать"}
          </button>
        </>
      )}
    </form>
  );
}
