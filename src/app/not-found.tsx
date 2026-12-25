import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md py-10 text-center">
      <h1 className="text-2xl font-semibold">Страница не найдена</h1>
      <Link href="/" className="btn-primary mt-6">
        Вернуться в журнал
      </Link>
    </div>
  );
}
