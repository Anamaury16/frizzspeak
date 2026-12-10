import { supabase } from '../../lib/supabase'
import type { User, UserSettings, Enrollment } from '../../types'

export async function getCurrentEnrollment(userId: string): Promise<Enrollment | null> {
  const { data, error } = await supabase
    .from('enrollments')
    .select('*')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  if (error || !data) return null

  return {
    id: data.id,
    userId: data.user_id,
    language: data.language,
    studyMode: data.study_mode,
    currentLevel: data.current_level,
    currentModuleId: data.current_module_id,
    currentDayNumber: data.current_day_number,
    startedAt: data.started_at,
    updatedAt: data.updated_at,
  }
}

export async function getSettings(userId: string): Promise<UserSettings> {
  const { data } = await supabase
    .from('user_settings')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle()

  if (!data) {
    return { userId, appearanceMode: 'light', audioAccent: 'us', defaultPlaybackSpeed: 1, spanishHelpLevel: 'lots' }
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

export async function updateProfile(userId: string, patch: { fullName?: string; avatarUrl?: string }): Promise<User> {
  const updates: Record<string, unknown> = {}
  if (patch.fullName)   updates.full_name  = patch.fullName
  if (patch.avatarUrl)  updates.avatar_url = patch.avatarUrl

  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', userId)
    .select()
    .single()

  if (error) throw new Error(error.message)

  return {
    id: data.id,
    email: data.email,
    fullName: data.full_name,
    avatarUrl: data.avatar_url ?? undefined,
    createdAt: data.created_at,
  }
}
