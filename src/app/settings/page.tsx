import { connection } from "next/server";
import { updateTimezoneAction } from "@/app/actions";
import { getSettings } from "@/lib/appointments";

export const metadata = { title: "Настройки" };

export default async function SettingsPage({ searchParams }: PageProps<"/settings">) {
  await connection();
  const params = await searchParams;
  const { timezone } = await getSettings();
  const error = typeof params.error === "string" ? params.error : "";

  return (
    <div className="stack">
      <h1>Настройки</h1>
      {error && <p className="error" role="alert">{error}</p>}
      <form action={updateTimezoneAction} className="card form">
        <label className="field-label">
          <span className="label">Часовой пояс</span>
          <input name="timezone" className="field" defaultValue={timezone} required />
        </label>
        <p className="muted">Например: Europe/Moscow, Asia/Yekaterinburg.</p>
        <button className="btn primary" type="submit">Сохранить</button>
      </form>
    </div>
  );
}
