"use client";

import { startTransition, useActionState } from "react";
import { updateTimezoneAction } from "@/app/actions";
import { initialFormState } from "@/lib/form-state";

/** Выбор часового пояса мастера. */
export function TimezoneForm({ current }: { current: string }) {
  const [state, formAction, isPending] = useActionState(updateTimezoneAction, initialFormState);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => {
      formAction(formData);
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <label htmlFor="timezone" className="label">
          Часовой пояс
        </label>
        <input
          id="timezone"
          name="timezone"
          type="text"
          className="field"
          defaultValue={current}
          placeholder="Europe/Moscow"
          required
        />
        <p className="mt-1 text-sm text-stone-500">
          Формат IANA, например Europe/Moscow, Asia/Yekaterinburg, Europe/Berlin.
        </p>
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
      <button type="submit" disabled={isPending} className="btn-primary">
        {isPending ? "Сохраняем…" : "Сохранить"}
      </button>
    </form>
  );
}
