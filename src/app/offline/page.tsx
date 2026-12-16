import Link from "next/link";

export const metadata = { title: "Нет соединения" };

export default function OfflinePage() {
  return (
    <div className="mx-auto max-w-md py-10 text-center">
      <h1 className="text-2xl font-semibold text-stone-900">Нет соединения с интернетом</h1>
      <p className="mt-3 text-stone-600">
        Проверьте, пожалуйста, подключение к сети. Как только интернет появится, нажмите кнопку
        ниже — журнал снова загрузится.
      </p>
      <Link href="/" className="btn-primary mt-6">
        Открыть журнал
      </Link>
    </div>
  );
}
