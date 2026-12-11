import { supabase } from '../../lib/supabase'
import type { Enrollment, StudyMode, UserSettings } from '../../types'

function mapEnrollment(row: Record<string, unknown>): Enrollment {
  return {
    id: row.id as string,
    userId: row.user_id as string,
    language: row.language as Enrollment['language'],
    studyMode: row.study_mode as Enrollment['studyMode'],
    currentLevel: row.current_level as Enrollment['currentLevel'],
    currentModuleId: row.current_module_id as string,
    currentDayNumber: row.current_day_number as number,
    startedAt: row.started_at as string,
    updatedAt: row.updated_at as string,
  }
}

async function getCurrentEnrollment(userId: string): Promise<Enrollment | null> {
  const { data, error } = await supabase
    .from('enrollments')
    .select('*')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  if (error) throw new Error(error.message)
  return data ? mapEnrollment(data) : null
}

/** Devuelve la inscripción del usuario; si es nuevo, lo inscribe en inglés A1. */
export async function ensureEnrollment(userId: string): Promise<Enrollment> {
  const existing = await getCurrentEnrollment(userId)
  if (existing) return existing

  // ignoreDuplicates: dos pestañas pueden intentar inscribir a la vez.
  const { error } = await supabase
    .from('enrollments')
    .upsert({ user_id: userId, language: 'english' }, { onConflict: 'user_id,language', ignoreDuplicates: true })
  if (error) throw new Error(error.message)

  const created = await getCurrentEnrollment(userId)
  if (!created) throw new Error('No se pudo crear la inscripción')
  const { error: statsError } = await supabase
    .from('enrollment_stats')
    .upsert({ enrollment_id: created.id }, { onConflict: 'enrollment_id', ignoreDuplicates: true })
  if (statsError) throw new Error(statsError.message)
  return created
}

export const DEFAULT_SETTINGS: Omit<UserSettings, 'userId'> = {
  appearanceMode: 'light',
  audioAccent: 'us',
  defaultPlaybackSpeed: 1,
  spanishHelpLevel: 'lots',
}

export async function getSettings(userId: string): Promise<UserSettings> {
  const { data } = await supabase
    .from('user_settings')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle()

  if (!data) {
    return { userId, ...DEFAULT_SETTINGS }
  }

  return {
    userId: data.user_id,
    appearanceMode: data.appearance_mode,
    audioAccent: data.audio_accent,
    defaultPlaybackSpeed: Number(data.default_playback_speed) as 0.75 | 1 | 1.25,
    spanishHelpLevel: data.spanish_help_level,
  }
}

export async function updateSettings(userId: string, settings: Partial<UserSettings>): Promise<UserSettings> {
  const updates: Record<string, unknown> = { user_id: userId, updated_at: new Date().toISOString() }
  if (settings.appearanceMode !== undefined)       updates.appearance_mode = settings.appearanceMode
  if (settings.audioAccent !== undefined)          updates.audio_accent = settings.audioAccent
  if (settings.defaultPlaybackSpeed !== undefined) updates.default_playback_speed = settings.defaultPlaybackSpeed
  if (settings.spanishHelpLevel !== undefined)     updates.spanish_help_level = settings.spanishHelpLevel

  const { data, error } = await supabase
    .from('user_settings')
    .upsert(updates, { onConflict: 'user_id' })
    .select()
    .single()

  if (error) throw new Error(error.message)

  return {
    userId: data.user_id,
    appearanceMode: data.appearance_mode,
    audioAccent: data.audio_accent,
    defaultPlaybackSpeed: Number(data.default_playback_speed) as 0.75 | 1 | 1.25,
    spanishHelpLevel: data.spanish_help_level,
  }
}

export async function updateFullName(userId: string, fullName: string): Promise<void> {
  const { error } = await supabase.from('profiles').update({ full_name: fullName }).eq('id', userId)
  if (error) throw new Error(error.message)

  // El nombre que muestra la app sale de la sesión, no de la tabla profiles.
  const { error: authError } = await supabase.auth.updateUser({ data: { full_name: fullName } })
  if (authError) throw new Error(authError.message)
}

export async function updateStudyMode(enrollmentId: string, studyMode: StudyMode): Promise<void> {
  const { error } = await supabase
    .from('enrollments')
    .update({ study_mode: studyMode, updated_at: new Date().toISOString() })
    .eq('id', enrollmentId)
  if (error) throw new Error(error.message)
}

export async function getAvatar(userId: string): Promise<string | null> {
  const { data, error } = await supabase.from('profiles').select('avatar_url').eq('id', userId).maybeSingle()
  if (error) throw new Error(error.message)
  return data?.avatar_url ?? null
}

export async function updateAvatar(userId: string, avatarUrl: string | null): Promise<void> {
  const { error } = await supabase.from('profiles').update({ avatar_url: avatarUrl }).eq('id', userId)
  if (error) throw new Error(error.message)
}
