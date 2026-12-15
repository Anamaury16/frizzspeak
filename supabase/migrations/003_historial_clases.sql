-- ============================================================
-- FrizzSpeak — Historial de clases
-- Guarda el contenido de cada clase (lo genera la IA y antes se perdía al
-- terminar el día) y lo que escribió el estudiante, para poder releerlo.
-- Se puede ejecutar más de una vez sin efectos secundarios.
-- ============================================================

create table if not exists lesson_records (
  id             uuid primary key default uuid_generate_v4(),
  enrollment_id  uuid        not null references enrollments(id) on delete cascade,
  day_id         text        not null,
  -- Contenido de cada bloque: [[índice, contenido], …]
  content        jsonb       not null default '[]',
  -- Lo que escribió el estudiante y su corrección: { writing, simulation }
  student_work   jsonb       not null default '{}',
  updated_at     timestamptz not null default now(),
  unique (enrollment_id, day_id)
);

alter table lesson_records enable row level security;

drop policy if exists "Usuario ve su historial de clases" on lesson_records;
create policy "Usuario ve su historial de clases"
  on lesson_records for all
  using (enrollment_id in (select id from enrollments where user_id = auth.uid()))
  with check (enrollment_id in (select id from enrollments where user_id = auth.uid()));

grant select, insert, update, delete on lesson_records to authenticated;
