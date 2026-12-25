-- Активные записи не могут пересекаться. Интервал полуоткрытый: [начало, конец).
ALTER TABLE "appointments"
  ADD CONSTRAINT "appointments_no_overlap_active"
  EXCLUDE USING gist (tstzrange("starts_at", "ends_at", '[)') WITH &&)
  WHERE ("status" IN ('pending', 'confirmed'));
