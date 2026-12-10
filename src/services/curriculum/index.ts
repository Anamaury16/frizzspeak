import { supabase } from '../../lib/supabase'
import type { Module, Day, ContentStatus } from '../../types'
import { allModules } from './mockData'

// ─── Curriculum content (always static — managed by admins) ──────────────────

export async function getModule(moduleId: string): Promise<Module | null> {
  return allModules.find(m => m.id === moduleId) ?? null
}

export async function getDay(dayId: string): Promise<Day | null> {
  for (const mod of allModules) {
    const found = mod.days.find(d => d.id === dayId)
    if (found) return found
  }
  return null
}

// ─── User progress (from Supabase) ───────────────────────────────────────────

/**
 * Returns the modules accessible to this enrollment.
 * Logic: the enrollment's current_level determines which modules are unlocked.
 * All modules up to and including the current level are accessible.
 */
export async function getModules(enrollmentId: string): Promise<Module[]> {
  const { data } = await supabase
    .from('enrollments')
    .select('current_level, language')
    .eq('id', enrollmentId)
    .maybeSingle()

  if (!data) {
    // Fallback: show A1 only
    return allModules.filter(m => m.level === 'A1')
  }

  const levelOrder = ['A1', 'A2', 'B1', 'B2', 'C1']
  const currentIdx = levelOrder.indexOf(data.current_level)
  const allowedLevels = levelOrder.slice(0, currentIdx + 1)

  return allModules.filter(
    m => m.language === data.language && allowedLevels.includes(m.level)
  )
}

/**
 * Returns the status of a specific day for this enrollment.
 * Reads from day_progress table. If no record, the day is locked by default
 * except for day-1 of the current level which starts as available.
 */
export async function getDayStatus(enrollmentId: string, dayId: string): Promise<ContentStatus> {
  const { data } = await supabase
    .from('day_progress')
    .select('status')
    .eq('enrollment_id', enrollmentId)
    .eq('day_id', dayId)
    .maybeSingle()

  if (data?.status) return data.status as ContentStatus

  // No record — check if it should be unlocked (first day of current level)
  const { data: enrollment } = await supabase
    .from('enrollments')
    .select('current_level, current_day_number, current_module_id')
    .eq('id', enrollmentId)
    .maybeSingle()

  if (!enrollment) return 'locked'

  const moduleId = `mod-${enrollment.current_level.toLowerCase()}`
  if (dayId === `${moduleId.replace('mod-', 'day-')}-1` || dayId === `day-${enrollment.current_level.toLowerCase()}-1`) {
    return 'available'
  }

  return 'locked'
}

/**
 * Marks a day as completed and unlocks the next one.
 * Also updates the enrollment's current_day_number.
 */
export async function completeDay(enrollmentId: string, dayId: string, score?: number): Promise<void> {
  const now = new Date().toISOString()

  // Upsert day_progress
  await supabase.from('day_progress').upsert({
    enrollment_id: enrollmentId,
    day_id: dayId,
    module_id: dayId.replace(/day-(.+)-\d+$/, 'mod-$1'),
    status: 'completed',
    completed_at: now,
    best_score: score ?? null,
  }, { onConflict: 'enrollment_id,day_id' })

  // Parse day number and find next day
  const match = dayId.match(/day-(\w+)-(\d+)$/)
  if (!match) return

  const [, levelPart, dayNumStr] = match
  const nextDayNum = parseInt(dayNumStr, 10) + 1
  const nextDayId = `day-${levelPart}-${nextDayNum}`

  // Check if next day exists in curriculum
  let nextExists = false
  for (const mod of allModules) {
    if (mod.days.find(d => d.id === nextDayId)) { nextExists = true; break }
  }

  if (nextExists) {
    // Unlock next day
    await supabase.from('day_progress').upsert({
      enrollment_id: enrollmentId,
      day_id: nextDayId,
      module_id: `mod-${levelPart}`,
      status: 'available',
      unlocked_at: now,
    }, { onConflict: 'enrollment_id,day_id' })

    // Update enrollment current day
    await supabase.from('enrollments').update({
      current_day_number: nextDayNum,
      updated_at: now,
    }).eq('id', enrollmentId)
  }

  // Update enrollment_stats
  await supabase.rpc('increment_xp', { p_enrollment_id: enrollmentId, p_xp: 50 })
}

export { allModules }
