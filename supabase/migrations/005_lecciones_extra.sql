-- ============================================================
-- FrizzSpeak — Lecciones extra
-- Progreso de las lecciones de gramática y temas prácticos.
-- Se puede ejecutar más de una vez sin efectos secundarios.
-- ============================================================

create table if not exists extra_lesson_progress (
  id             uuid primary key default uuid_generate_v4(),
  enrollment_id  uuid        not null references enrollments(id) on delete cascade,
  lesson_id      text        not null,
  best_score     int         not null,
  completed_at   timestamptz not null default now(),
  unique (enrollment_id, lesson_id)
);

alter table extra_lesson_progress enable row level security;

drop policy if exists "Usuario ve su progreso de lecciones extra" on extra_lesson_progress;
create policy "Usuario ve su progreso de lecciones extra"
  on extra_lesson_progress for all
  using (enrollment_id in (select id from enrollments where user_id = auth.uid()))
  with check (enrollment_id in (select id from enrollments where user_id = auth.uid()));

grant select, insert, update, delete on extra_lesson_progress to authenticated;

-- Juegos nuevos.
alter type game_id_enum add value if not exists 'definition_match';
alter type game_id_enum add value if not exists 'category_sort';
alter type game_id_enum add value if not exists 'grammar_snap';
alter type game_id_enum add value if not exists 'number_dictation';
