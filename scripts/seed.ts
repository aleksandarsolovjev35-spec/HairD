import "dotenv/config";
import { closeDb } from "@/db";
import { createAppointment, createService, getSettings, listServices } from "@/lib/appointments";

/**
 * Наполняет пустую базу примерами: несколько услуг и пара записей на сегодня.
 * Запуск: npm run db:seed
 */
async function main() {
  const existing = await listServices();
  if (existing.length > 0) {
    console.log(`В базе уже есть услуги (${existing.length}) — наполнение пропущено.`);
    return;
  }

  const haircut = await createService({ name: "Стрижка", durationMin: 45, priceRub: 1500 });
  const beard = await createService({ name: "Стрижка бороды", durationMin: 30, priceRub: 800 });
  await createService({ name: "Стрижка + борода", durationMin: 75, priceRub: 2100 });

  const { timezone } = await getSettings();
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: timezone }).format(new Date());

  await createAppointment(
    { serviceId: haircut.id, date: today, time: "10:00", clientName: "Анна", clientPhone: "+7 999 123-45-67" },
    timezone,
  );
  await createAppointment(
    { serviceId: beard.id, date: today, time: "12:00", clientName: "Иван", notes: "Покороче сзади" },
    timezone,
  );

  console.log(`Добавлены примеры услуг и две записи на ${today}.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => closeDb());
