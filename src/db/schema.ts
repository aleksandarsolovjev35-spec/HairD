import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

/**
 * Услуги мастера: что можно записать клиенту.
 */
export const services = pgTable(
  "services",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    durationMin: integer("duration_min").notNull(),
    priceRub: integer("price_rub").notNull().default(0),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    check("services_duration_positive", sql`${t.durationMin} > 0`),
    check("services_price_non_negative", sql`${t.priceRub} >= 0`),
    check("services_name_not_blank", sql`length(btrim(${t.name})) > 0`),
  ],
);

/**
 * Настройки — всегда одна строка (id = 1).
 */
export const settings = pgTable(
  "settings",
  {
    id: integer("id").primaryKey().default(1),
    timezone: text("timezone").notNull().default("Europe/Moscow"),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    check("settings_single_row", sql`${t.id} = 1`),
    check("settings_timezone_not_blank", sql`length(btrim(${t.timezone})) > 0`),
  ],
);

/**
 * Приёмы (записи клиентов).
 * Момент времени хранится в UTC (timestamptz), отображается в часовом поясе мастера.
 *
 * Поля serviceNameSnapshot / priceRubSnapshot / durationMinSnapshot — снимок услуги
 * на момент записи: если мастер потом изменит цену или название, история не «поедет».
 */
export const appointments = pgTable(
  "appointments",
  {
    id: serial("id").primaryKey(),
    serviceId: integer("service_id")
      .notNull()
      .references(() => services.id),
    clientName: text("client_name").notNull(),
    clientPhone: text("client_phone"),
    notes: text("notes"),
    startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
    endsAt: timestamp("ends_at", { withTimezone: true }).notNull(),
    status: text("status").notNull().default("confirmed"),
    source: text("source").notNull().default("master"),
    // Токен для управления записью клиентом (ссылка из письма, онлайн-запись).
    manageToken: text("manage_token"),
    serviceNameSnapshot: text("service_name_snapshot").notNull(),
    priceRubSnapshot: integer("price_rub_snapshot").notNull(),
    durationMinSnapshot: integer("duration_min_snapshot").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("appointments_starts_at_idx").on(t.startsAt),
    index("appointments_service_id_idx").on(t.serviceId),
    uniqueIndex("appointments_manage_token_idx").on(t.manageToken),
    check(
      "appointments_status_valid",
      sql`${t.status} in ('pending', 'confirmed', 'completed', 'cancelled', 'no_show')`,
    ),
    check("appointments_source_valid", sql`${t.source} in ('master', 'online')`),
    check("appointments_time_valid", sql`${t.startsAt} < ${t.endsAt}`),
    check(
      "appointments_client_name_not_blank",
      sql`length(btrim(${t.clientName})) > 0`,
    ),
    check("appointments_price_non_negative", sql`${t.priceRubSnapshot} >= 0`),
    check("appointments_duration_positive", sql`${t.durationMinSnapshot} > 0`),
  ],
);
