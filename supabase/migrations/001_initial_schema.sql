-- ============================================================
-- FrizzSpeak — Esquema inicial
-- Corre esto en: Supabase → SQL Editor → New query → Run
-- ============================================================

-- ── Extensiones ──────────────────────────────────────────────
create extension if not exists "uuid-ossp";

-- ── Tipos enumerados ─────────────────────────────────────────
create type language_enum      as enum ('english', 'portuguese', 'french');
create type cefr_level         as enum ('A1', 'A2', 'B1', 'B2', 'C1');
create type study_mode         as enum ('intensive', 'semi_intensive', 'extended');
create type content_status     as enum ('locked', 'available', 'in_progress', 'completed', 'needs_review');
create type word_type          as enum ('daily_life', 'personal', 'professional', 'phrasal_verb', 'collocation', 'idiom', 'extra');
create type word_status        as enum ('new', 'learning', 'mastered');
create type task_type          as enum ('song', 'podcast', 'video', 'article');
create type task_status_enum   as enum ('pending', 'completed');
create type note_template      as enum ('blank', 'daily', 'interview_prep', 'grammar_summary', 'work_vocabulary');
create type appearance_mode    as enum ('light', 'dark', 'auto');
create type audio_accent       as enum ('us', 'uk');
create type spanish_help_level as enum ('lots', 'little', 'none');
create type exam_section       as enum ('reading', 'listening', 'grammar', 'vocabulary', 'writing', 'simulation');
create type game_id_enum       as enum (
  'word_rush', 'wordle', 'phrasal_verb_builder', 'listening_bingo',
  'hangman', 'error_detective', 'story_order', 'sentence_builder',
  'escape_room', 'stress_hunter', 'collocation_match', 'boss_battle'
);

-- ============================================================
-- PERFILES DE USUARIO
-- (extiende auth.users de Supabase)
-- ============================================================
create table profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  email         text not null,
  full_name     text not null,
  avatar_url    text,
  created_at    timestamptz not null default now()
);

-- ── Trigger: crear perfil automáticamente al registrarse ─────
create or replace function handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1))
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();

-- ── Ajustes del usuario ───────────────────────────────────────
create table user_settings (
  user_id               uuid primary key references profiles(id) on delete cascade,
  appearance_mode       appearance_mode    not null default 'light',
  audio_accent          audio_accent       not null default 'us',
  default_playback_speed numeric(3,2)      not null default 1.0,
  spanish_help_level    spanish_help_level not null default 'lots',
  updated_at            timestamptz        not null default now()
);

-- ============================================================
-- INSCRIPCIONES
-- ============================================================
create table enrollments (
  id                uuid primary key default uuid_generate_v4(),
  user_id           uuid not null references profiles(id) on delete cascade,
  language          language_enum not null,
  study_mode        study_mode    not null default 'semi_intensive',
  current_level     cefr_level    not null default 'A1',
  current_module_id text          not null default 'mod-a1',
  current_day_number int          not null default 1,
  started_at        timestamptz   not null default now(),
  updated_at        timestamptz   not null default now(),
  unique(user_id, language)
);

-- ── Stats de inscripción ──────────────────────────────────────
create table enrollment_stats (
  enrollment_id        uuid primary key references enrollments(id) on delete cascade,
  total_xp             int         not null default 0,
  current_streak       int         not null default 0,
  longest_streak       int         not null default 0,
  total_study_minutes  int         not null default 0,
  completed_days       int         not null default 0,
  completed_modules    int         not null default 0,
  last_study_date      date,
  updated_at           timestamptz not null default now()
);

-- ============================================================
-- PROGRESO
-- ============================================================
create table module_progress (
  id             uuid primary key default uuid_generate_v4(),
  enrollment_id  uuid          not null references enrollments(id) on delete cascade,
  module_id      text          not null,
  status         content_status not null default 'locked',
  unlocked_at    timestamptz,
  completed_at   timestamptz,
  unique(enrollment_id, module_id)
);

create table day_progress (
  id                uuid primary key default uuid_generate_v4(),
  enrollment_id     uuid          not null references enrollments(id) on delete cascade,
  day_id            text          not null,
  module_id         text          not null,
  status            content_status not null default 'locked',
  completed_blocks  text[]        not null default '{}',
  best_score        int,
  unlocked_at       timestamptz,
  completed_at      timestamptz,
  unique(enrollment_id, day_id)
);

-- ── Sesiones de estudio ───────────────────────────────────────
create table study_sessions (
  id            uuid primary key default uuid_generate_v4(),
  enrollment_id uuid        not null references enrollments(id) on delete cascade,
  date          date        not null,
  minutes       int         not null default 0,
  unique(enrollment_id, date)
);

-- ============================================================
-- QUIZZES Y EXÁMENES
-- ============================================================
create table quiz_attempts (
  id            uuid primary key default uuid_generate_v4(),
  enrollment_id uuid        not null references enrollments(id) on delete cascade,
  quiz_id       text        not null,
  day_id        text        not null,
  answers       jsonb       not null default '{}',
  score         int         not null,
  passed        boolean     not null,
  completed_at  timestamptz not null default now()
);

create table exam_attempts (
  id              uuid primary key default uuid_generate_v4(),
  enrollment_id   uuid        not null references enrollments(id) on delete cascade,
  exam_id         text        not null,
  module_id       text        not null,
  section_scores  jsonb       not null default '{}',
  total_score     int         not null,
  passed          boolean     not null,
  completed_at    timestamptz not null default now(),
  certificate_id  uuid
);

-- ============================================================
-- CERTIFICADOS
-- ============================================================
create table certificates (
  id               uuid primary key default uuid_generate_v4(),
  unique_code      text        not null unique default upper(substr(md5(random()::text), 1, 12)),
  enrollment_id    uuid        not null references enrollments(id) on delete cascade,
  user_id          uuid        not null references profiles(id) on delete cascade,
  user_full_name   text        not null,
  language         language_enum not null,
  level            text        not null, -- CEFRLevel | 'final'
  issued_at        timestamptz not null default now(),
  exam_score       int         not null,
  section_scores   jsonb       not null default '{}',
  study_hours      int         not null default 0,
  completed_days   int         not null default 0
);

-- FK circular: exam_attempts → certificates
alter table exam_attempts
  add constraint fk_certificate
  foreign key (certificate_id) references certificates(id) on delete set null;

-- ============================================================
-- TAREAS / COMPROMISOS
-- ============================================================
create table tasks (
  id                  uuid primary key default uuid_generate_v4(),
  enrollment_id       uuid             not null references enrollments(id) on delete cascade,
  day_id              text             not null,
  type                task_type        not null,
  title               text             not null,
  artist              text,
  platform            text             not null,
  url                 text,
  duration_minutes    int              not null,
  level               cefr_level       not null,
  instructions        text             not null,
  words_to_find       text[]           not null default '{}',
  verification_note   text             not null,
  status              task_status_enum not null default 'pending',
  completed_at        timestamptz,
  user_notes          text,
  verification_result text,
  assigned_at         timestamptz      not null default now()
);

-- ============================================================
-- NOTAS
-- ============================================================
create table notes (
  id               uuid          primary key default uuid_generate_v4(),
  enrollment_id    uuid          not null references enrollments(id) on delete cascade,
  title            text          not null,
  template         note_template not null default 'blank',
  day_id           text,
  module_id        text,
  level            cefr_level,
  sections         jsonb         not null default '[]',
  tags             text[]        not null default '{}',
  is_auto_generated boolean      not null default false,
  created_at       timestamptz   not null default now(),
  updated_at       timestamptz   not null default now()
);

-- ============================================================
-- VOCABULARIO (estado por usuario)
-- ============================================================
create table word_status_records (
  id             uuid        primary key default uuid_generate_v4(),
  enrollment_id  uuid        not null references enrollments(id) on delete cascade,
  word_id        text        not null,
  status         word_status not null default 'new',
  next_review_at timestamptz not null default now(),
  review_count   int         not null default 0,
  confidence     int         not null default 0 check (confidence between 0 and 5),
  saved_at       timestamptz not null default now(),
  unique(enrollment_id, word_id)
);

-- ── Flashcards SRS ────────────────────────────────────────────
create table flashcard_progress (
  id             uuid        primary key default uuid_generate_v4(),
  enrollment_id  uuid        not null references enrollments(id) on delete cascade,
  word_id        text        not null,
  due_date       timestamptz not null default now(),
  interval_days  int         not null default 1,
  ease_factor    numeric(4,2) not null default 2.5,
  repetitions    int         not null default 0,
  status         word_status not null default 'new',
  updated_at     timestamptz not null default now(),
  unique(enrollment_id, word_id)
);

-- ============================================================
-- JUEGOS
-- ============================================================
create table game_records (
  id            uuid         primary key default uuid_generate_v4(),
  enrollment_id uuid         not null references enrollments(id) on delete cascade,
  game_id       game_id_enum not null,
  score         int          not null,
  xp_earned     int          not null,
  words_failed  text[]       not null default '{}',
  played_at     timestamptz  not null default now()
);

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- Los usuarios solo ven y modifican sus propios datos
-- ============================================================
alter table profiles           enable row level security;
alter table user_settings      enable row level security;
alter table enrollments        enable row level security;
alter table enrollment_stats   enable row level security;
alter table module_progress    enable row level security;
alter table day_progress       enable row level security;
alter table study_sessions     enable row level security;
alter table quiz_attempts      enable row level security;
alter table exam_attempts      enable row level security;
alter table certificates       enable row level security;
alter table tasks              enable row level security;
alter table notes              enable row level security;
alter table word_status_records enable row level security;
alter table flashcard_progress  enable row level security;
alter table game_records        enable row level security;

-- profiles
create policy "Usuario ve su propio perfil"
  on profiles for all using (auth.uid() = id);

-- user_settings
create policy "Usuario ve sus ajustes"
  on user_settings for all using (auth.uid() = user_id);

-- enrollments
create policy "Usuario ve sus inscripciones"
  on enrollments for all using (auth.uid() = user_id);

-- enrollment_stats (acceso vía enrollment)
create policy "Usuario ve sus stats"
  on enrollment_stats for all
  using (enrollment_id in (select id from enrollments where user_id = auth.uid()));

-- module_progress
create policy "Usuario ve su progreso de módulos"
  on module_progress for all
  using (enrollment_id in (select id from enrollments where user_id = auth.uid()));

-- day_progress
create policy "Usuario ve su progreso de días"
  on day_progress for all
  using (enrollment_id in (select id from enrollments where user_id = auth.uid()));

-- study_sessions
create policy "Usuario ve sus sesiones"
  on study_sessions for all
  using (enrollment_id in (select id from enrollments where user_id = auth.uid()));

-- quiz_attempts
create policy "Usuario ve sus quizzes"
  on quiz_attempts for all
  using (enrollment_id in (select id from enrollments where user_id = auth.uid()));

-- exam_attempts
create policy "Usuario ve sus exámenes"
  on exam_attempts for all
  using (enrollment_id in (select id from enrollments where user_id = auth.uid()));

-- certificates
create policy "Usuario ve sus certificados"
  on certificates for all using (auth.uid() = user_id);

-- tasks
create policy "Usuario ve sus tareas"
  on tasks for all
  using (enrollment_id in (select id from enrollments where user_id = auth.uid()));

-- notes
create policy "Usuario ve sus notas"
  on notes for all
  using (enrollment_id in (select id from enrollments where user_id = auth.uid()));

-- word_status_records
create policy "Usuario ve su vocabulario"
  on word_status_records for all
  using (enrollment_id in (select id from enrollments where user_id = auth.uid()));

-- flashcard_progress
create policy "Usuario ve sus flashcards"
  on flashcard_progress for all
  using (enrollment_id in (select id from enrollments where user_id = auth.uid()));

-- game_records
create policy "Usuario ve sus juegos"
  on game_records for all
  using (enrollment_id in (select id from enrollments where user_id = auth.uid()));

-- ============================================================
-- DATOS INICIALES — 2 estudiantes de prueba
-- (se crean vía Supabase Auth, luego insertamos sus datos)
-- ============================================================

-- Nota: reemplaza los UUIDs con los que genere Supabase Auth
-- al crear los usuarios desde Authentication → Users → Add user

-- insert into enrollments (user_id, language, study_mode, current_level, current_day_number)
-- values
--   ('<uuid-maria>', 'english', 'intensive', 'A1', 1),
--   ('<uuid-carlos>', 'english', 'semi_intensive', 'B1', 3);
