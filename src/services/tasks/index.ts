import { supabase } from '../../lib/supabase'
import type { CEFRLevel, Day, Task, TaskStatus, TaskType } from '../../types'
import { taskFor } from './assignments'
import { LEGACY_ARTICLE_DAYS } from './readings'

export { MIN_ANSWER_WORDS, referenceFor } from './assignments'
export { readingFor } from './readings'

function mapTask(row: Record<string, unknown>): Task {
  return {
    id: row.id as string,
    enrollmentId: row.enrollment_id as string,
    dayId: row.day_id as string,
    type: row.type as TaskType,
    title: row.title as string,
    artist: (row.artist as string | null) ?? undefined,
    platform: row.platform as string,
    url: (row.url as string | null) ?? undefined,
    durationMinutes: row.duration_minutes as number,
    level: row.level as CEFRLevel,
    instructions: row.instructions as string,
    wordsToFind: (row.words_to_find as string[]) ?? [],
    verificationNote: row.verification_note as string,
    status: row.status as TaskStatus,
    completedAt: (row.completed_at as string | null) ?? undefined,
    userNotes: (row.user_notes as string | null) ?? undefined,
    verificationResult: (row.verification_result as string | null) ?? undefined,
    assignedAt: row.assigned_at as string,
  }
}

export async function getTasks(enrollmentId: string, status?: TaskStatus): Promise<Task[]> {
  let query = supabase
    .from('tasks')
    .select('*')
    .eq('enrollment_id', enrollmentId)
    .order('assigned_at', { ascending: false })

  if (status) query = query.eq('status', status)

  const { data, error } = await query
  if (error) throw new Error(error.message)
  return Promise.all((data ?? []).map(mapTask).map(upgradeLegacyTask))
}

/**
 * Las tareas pendientes de Wikipedia se cambian por la lectura propia del mismo
 * día, con su pregunta. Las ya completadas se quedan como estaban.
 */
async function upgradeLegacyTask(task: Task): Promise<Task> {
  const day = LEGACY_ARTICLE_DAYS[task.title]
  if (task.status !== 'pending' || task.type !== 'article' || !day || !task.url?.includes('wikipedia.org')) return task
  const t = taskFor(task.level, day)
  const { data, error } = await supabase
    .from('tasks')
    .update({
      title: t.title,
      platform: t.platform,
      url: null,
      duration_minutes: t.durationMinutes,
      instructions: t.instructions,
      verification_note: t.question,
    })
    .eq('id', task.id)
    .select()
    .single()
  if (error) {
    console.error(error)
    return task
  }
  return mapTask(data)
}

export async function getTask(taskId: string): Promise<Task | null> {
  const { data } = await supabase.from('tasks').select('*').eq('id', taskId).maybeSingle()
  return data ? mapTask(data) : null
}

export async function markTaskDone(task: Task, notes: string, feedback: string): Promise<Task> {
  const { data, error } = await supabase
    .from('tasks')
    .update({
      status: 'completed',
      completed_at: new Date().toISOString(),
      user_notes: notes,
      verification_result: feedback,
    })
    .eq('id', task.id)
    .select()
    .single()

  if (error) throw new Error(error.message)
  return mapTask(data)
}

// ─── Asignación automática ────────────────────────────────────────────────────

/** Deja una tarea al terminar un día. Si ese día ya dio una, no hace nada. */
export async function assignDayTask(enrollmentId: string, day: Day, level: CEFRLevel, words: string[]): Promise<void> {
  const { count, error } = await supabase
    .from('tasks')
    .select('*', { count: 'exact', head: true })
    .eq('enrollment_id', enrollmentId)
    .eq('day_id', day.id)
  if (error) throw new Error(error.message)
  if (count) return

  const t = taskFor(level, day.dayNumber)
  const { error: insertError } = await supabase.from('tasks').insert({
    enrollment_id: enrollmentId,
    day_id: day.id,
    type: t.type,
    title: t.title,
    artist: t.artist ?? null,
    platform: t.platform,
    url: t.url ?? null,
    duration_minutes: t.durationMinutes,
    level,
    instructions: t.instructions,
    words_to_find: words.slice(0, 6),
    // La pregunta en inglés que debe responder.
    verification_note: t.question,
  })
  if (insertError) throw new Error(insertError.message)
}
