import { supabase } from '../../lib/supabase'
import type { Task, TaskStatus, CEFRLevel, TaskType } from '../../types'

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
  return (data ?? []).map(mapTask)
}

export async function getTask(taskId: string): Promise<Task | null> {
  const { data } = await supabase.from('tasks').select('*').eq('id', taskId).maybeSingle()
  return data ? mapTask(data) : null
}

export async function markTaskDone(taskId: string, notes: string): Promise<Task> {
  const { data, error } = await supabase
    .from('tasks')
    .update({
      status: 'completed',
      completed_at: new Date().toISOString(),
      user_notes: notes,
      verification_result: '¡Buen trabajo! Tu compromiso ha sido registrado. Sigue practicando.',
    })
    .eq('id', taskId)
    .select()
    .single()

  if (error) throw new Error(error.message)
  return mapTask(data)
}
