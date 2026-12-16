-- ============================================================
-- FrizzSpeak — Revisión del examen
-- Guarda las preguntas, las respuestas del estudiante, la corrección y la
-- explicación de cada error, para poder revisar el examen después.
-- Se puede ejecutar más de una vez sin efectos secundarios.
-- ============================================================

alter table exam_attempts
  add column if not exists review jsonb;
