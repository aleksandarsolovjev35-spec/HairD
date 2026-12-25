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
} from "drizzle-orm/pg-core";

export const services = pgTable(
  "services",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    durationMin: integer("duration_min").notNull(),
    priceRub: integer("price_rub").notNull().default(0),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    check("services_name_not_blank", sql`length(btrim(${table.name})) > 0`),
    check("services_duration_positive", sql`${table.durationMin} > 0`),
    check("services_price_non_negative", sql`${table.priceRub} >= 0`),
  ],
);

export const settings = pgTable(
  "settings",
  {
    id: integer("id").primaryKey().default(1),
    timezone: text("timezone").notNull().default("Europe/Moscow"),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    check("settings_single_row", sql`${table.id} = 1`),
    check("settings_timezone_not_blank", sql`length(btrim(${table.timezone})) > 0`),
  ],
);

export const appointments = pgTable(
  "appointments",
  {
    id: serial("id").primaryKey(),
    serviceId: integer("service_id").notNull().references(() => services.id),
    clientName: text("client_name").notNull(),
    clientPhone: text("client_phone"),
    notes: text("notes"),
    startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
    endsAt: timestamp("ends_at", { withTimezone: true }).notNull(),
    status: text("status").notNull().default("confirmed"),
    // Снимок услуги сохраняет цену и длительность на момент записи.
    serviceNameSnapshot: text("service_name_snapshot").notNull(),
    priceRubSnapshot: integer("price_rub_snapshot").notNull(),
    durationMinSnapshot: integer("duration_min_snapshot").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("appointments_starts_at_idx").on(table.startsAt),
    index("appointments_service_id_idx").on(table.serviceId),
    check("appointments_status_valid", sql`${table.status} in ('pending', 'confirmed', 'completed', 'cancelled', 'no_show')`),
    check("appointments_time_valid", sql`${table.startsAt} < ${table.endsAt}`),
    check("appointments_client_name_not_blank", sql`length(btrim(${table.clientName})) > 0`),
    check("appointments_price_non_negative", sql`${table.priceRubSnapshot} >= 0`),
    check("appointments_duration_positive", sql`${table.durationMinSnapshot} > 0`),
  ],
);
