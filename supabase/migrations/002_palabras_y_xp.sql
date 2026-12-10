-- ============================================================
-- FrizzSpeak — Palabras con contenido propio y XP
-- Se puede ejecutar más de una vez sin efectos secundarios.
-- ============================================================

-- Las palabras que genera la IA no están en el catálogo fijo de la app,
-- así que hay que guardar también su contenido (traducción, ejemplo…).
alter table word_status_records
  add column if not exists word_data jsonb;

-- Suma XP de forma atómica. Es security definer, así que comprueba que la
-- inscripción sea de quien llama: si no, cualquiera podría cambiar el XP ajeno.
create or replace function increment_xp(p_enrollment_id uuid, p_xp integer)
returns void
language plpgsql
security definer
set search_path to 'public'
as $$
begin
  update enrollment_stats
  set
    total_xp = total_xp + p_xp,
    updated_at = now()
  where enrollment_id = p_enrollment_id
    and enrollment_id in (select id from enrollments where user_id = auth.uid());
end;
$$;
