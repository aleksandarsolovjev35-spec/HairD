-- Ограничение на уровне базы: два активных приёма не могут пересекаться по времени.
-- Даже если в коде случится ошибка или два запроса придут одновременно,
-- PostgreSQL сам отклонит вторую запись (ошибка 23P01 exclusion_violation).
-- Интервал полуоткрытый [starts_at, ends_at), поэтому запись 10:00–11:00 и 11:00–12:00 — это нормально.
-- Отменённые/завершённые приёмы в проверке не участвуют (WHERE).
ALTER TABLE "appointments"
  ADD CONSTRAINT "appointments_no_overlap_active"
  EXCLUDE USING gist (tstzrange("starts_at", "ends_at", '[)') WITH &&)
  WHERE ("status" IN ('pending', 'confirmed'));
