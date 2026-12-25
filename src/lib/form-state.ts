/** Состояние формы после отправки (для useActionState). */
export type FormState = {
  ok: boolean;
  message?: string;
  errors?: Record<string, string>;
  /** Меняется после каждой успешной отправки — по нему форма сбрасывается. */
  submittedAt?: number;
};

export const initialFormState: FormState = { ok: false };
