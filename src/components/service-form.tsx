"use client";

import { startTransition, useActionState, useEffect, useRef } from "react";
import { createServiceAction, updateServiceAction } from "@/app/actions";
import { initialFormState, type FormState } from "@/lib/form-state";

type Props = {
  mode: "create" | "edit";
  serviceId?: number;
  defaults?: { name: string; durationMin: number; priceRub: number };
};

/** Форма добавления или редактирования услуги. */
export function ServiceForm({ mode, serviceId, defaults }: Props) {
  const action =
    mode === "edit" && serviceId !== undefined
      ? updateServiceAction.bind(null, serviceId)
      : createServiceAction;
  const [state, formAction, isPending] = useActionState<FormState, FormData>(
    action,
    initialFormState,
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (mode === "create" && state.ok) formRef.current?.reset();
  }, [mode, state.ok, state.submittedAt]);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => {
      formAction(formData);
    });
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="space-y-3">
      <div>
        <label htmlFor={`name-${mode}-${serviceId ?? "new"}`} className="label">
          Название
        </label>
        <input
          id={`name-${mode}-${serviceId ?? "new"}`}
          name="name"
          type="text"
          className="field"
          defaultValue={defaults?.name}
          placeholder="Например, Стрижка"
          required
        />
        {state.errors?.name && <p className="error-text">{state.errors.name}</p>}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor={`duration-${mode}-${serviceId ?? "new"}`} className="label">
            Длительность, мин
          </label>
          <input
            id={`duration-${mode}-${serviceId ?? "new"}`}
            name="durationMin"
            type="number"
            inputMode="numeric"
            min={5}
            max={600}
            step={5}
            className="field"
            defaultValue={defaults?.durationMin}
            required
          />
          {state.errors?.durationMin && <p className="error-text">{state.errors.durationMin}</p>}
        </div>
        <div>
          <label htmlFor={`price-${mode}-${serviceId ?? "new"}`} className="label">
            Цена, ₽
          </label>
          <input
            id={`price-${mode}-${serviceId ?? "new"}`}
            name="priceRub"
            type="number"
            inputMode="numeric"
            min={0}
            step={50}
            className="field"
            defaultValue={defaults?.priceRub}
            required
          />
          {state.errors?.priceRub && <p className="error-text">{state.errors.priceRub}</p>}
        </div>
      </div>

      {state.message && (
        <p
          role="status"
          className={`rounded-lg px-3 py-2 text-sm ${
            state.ok ? "bg-teal-50 text-teal-800" : "bg-red-50 text-red-700"
          }`}
        >
          {state.message}
        </p>
      )}

      <button type="submit" disabled={isPending} className="btn-primary w-full sm:w-auto">
        {isPending ? "Сохраняем…" : mode === "create" ? "Добавить услугу" : "Сохранить"}
      </button>
    </form>
  );
}
