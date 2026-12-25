# Журнал мастера

Небольшое веб-приложение для мастера-парикмахера: записи клиентов, услуги и часовой пояс. Интерфейс на русском, данные хранятся в PostgreSQL.

## Запуск

Нужны Node.js 22+ и PostgreSQL 16.

```bash
npm install
cp .env.example .env
# По необходимости поправьте адрес базы в .env
npm run db:migrate
npm run dev
```

Откройте http://localhost:3000.

Для примера можно добавить услуги и две записи:

```bash
npm run db:seed
```

## Проверки

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

Тесты используют отдельную базу из `TEST_DATABASE_URL` и проверяют реальные SQL-ограничения, включая запрет пересекающихся записей.

## Основные команды базы

- `npm run db:migrate` — применить миграции;
- `npm run db:generate` — создать миграцию после изменения `src/db/schema.ts`;
- `npm run db:seed` — добавить примеры;
- `npm run db:studio` — открыть таблицы в Drizzle Studio.

## Структура

- `src/app` — страницы и серверные действия;
- `src/db` — схема базы и подключение;
- `src/lib` — записи, время и валидация;
- `drizzle` — SQL-миграции;
- `tests` — тесты;
- `public` — иконки и service worker для установки PWA.

Онлайн-запись клиентов и письма пока не добавлены.
