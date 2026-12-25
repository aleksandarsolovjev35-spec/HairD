# Журнал мастера

Небольшое приложение для мастера-парикмахера: записи клиентов, услуги и часовой пояс. Next.js, TypeScript, PostgreSQL и Drizzle ORM.

## Запуск

Нужны Node.js 22+ и PostgreSQL 16. Создайте базы `haird` и `haird_test`, затем:

```bash
npm install
cp .env.example .env
# По необходимости поправьте адреса баз в .env
npm run db:migrate
npm run db:seed
npm run dev
```

Откройте http://localhost:3000. `db:seed` добавляет примеры только в пустую базу.

## Проверки

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

Тесты используют `TEST_DATABASE_URL` и применяют те же SQL-миграции, что и приложение.

## Что дальше

Онлайн-запись клиентов, письма и PWA добавляются отдельными этапами.
