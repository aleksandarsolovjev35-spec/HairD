"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-md py-10 text-center">
      <h1 className="text-2xl font-semibold">Что-то пошло не так</h1>
      <p className="mt-3 text-stone-600">
        Не удалось загрузить данные. Попробуйте обновить страницу.
      </p>
      <button type="button" onClick={reset} className="btn-primary mt-6">
        Попробовать снова
      </button>
    </div>
  );
}
