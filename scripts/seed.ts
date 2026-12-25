import "dotenv/config";
import { closeDb } from "@/db";
import { createAppointment, createService, getSettings, listServices } from "@/lib/appointments";
import { todayISO } from "@/lib/schedule";

async function main() {
  if ((await listServices()).length > 0) {
    console.log("В базе уже есть услуги — пропускаем наполнение.");
    return;
  }

  const haircut = await createService({ name: "Стрижка", durationMin: 45, priceRub: 1500 });
  const beard = await createService({ name: "Стрижка бороды", durationMin: 30, priceRub: 800 });
  await createService({ name: "Стрижка + борода", durationMin: 75, priceRub: 2100 });

  const { timezone } = await getSettings();
  const today = todayISO(timezone);
  await createAppointment(
    { serviceId: haircut.id, date: today, time: "10:00", clientName: "Анна", clientPhone: "+7 999 123-45-67" },
    timezone,
  );
  await createAppointment(
    { serviceId: beard.id, date: today, time: "12:00", clientName: "Иван", notes: "Покороче сзади" },
    timezone,
  );
  console.log(`Добавлены примеры услуг и записей на ${today}.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => closeDb());
