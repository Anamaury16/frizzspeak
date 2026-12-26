import { supabase } from '../../lib/supabase'
import type { CEFRLevel, ContentStatus, ExerciseQuestion, Word } from '../../types'
import type { GrammarCorrection } from '../../lib/ai/grammar'
import { resolveWord } from '../words'

// Historial de clases: el contenido que generó la IA para cada día y lo que
// escribió el estudiante, para poder releerlo después.

/** Contenido de un bloque, tal como se mostró en la clase. */
export interface LessonBlockContent {
  inputType?: 'dialogue' | 'reading'
  text?: string
  discoveryQuestion?: string
  explanation?: string
  examples?: { sentence: string; translation: string; highlight: string }[]
  structure?: { label: string; pattern: string; example: string }[]
  whenToUse?: string[]
  commonMistakes?: { wrong: string; right: string; why: string }[]
  tip?: string
  exercises?: ExerciseQuestion[]
  character?: string
  characterRole?: string
  scenario?: string
  turns?: { speaker: 'character' | 'student'; text: string }[]
  questions?: ExerciseQuestion[]
  words?: Word[]
  writingPrompt?: string
  writingHints?: string[]
}

export interface StudentWork {
  writing?: { text: string; correction: GrammarCorrection }
  simulation?: { messages: { speaker: 'character' | 'student'; text: string }[]; correction: GrammarCorrection }
}

export interface LessonRecord {
  dayId: string
  content: Map<number, LessonBlockContent>
  studentWork: StudentWork
  updatedAt: string
}

export async function getLessonRecord(enrollmentId: string, dayId: string): Promise<LessonRecord | null> {
  const { data, error } = await supabase
    .from('lesson_records')
    .select('day_id, content, student_work, updated_at')
    .eq('enrollment_id', enrollmentId)
    .eq('day_id', dayId)
    .maybeSingle()
  if (error) throw new Error(error.message)
  if (!data) return null
  return {
    dayId: data.day_id,
    content: new Map((data.content ?? []) as [number, LessonBlockContent][]),
    studentWork: (data.student_work ?? {}) as StudentWork,
    updatedAt: data.updated_at,
  }
}

/** Guarda todo el contenido generado hasta ahora de la clase. */
export async function saveLessonContent<T>(enrollmentId: string, dayId: string, content: Map<number, T>): Promise<void> {
  const { error } = await supabase
    .from('lesson_records')
    .upsert(
      { enrollment_id: enrollmentId, day_id: dayId, content: [...content], updated_at: new Date().toISOString() },
      { onConflict: 'enrollment_id,day_id' },
    )
  if (error) throw new Error(error.message)
}

/** Guarda lo que escribió el estudiante sin borrar el resto. */
export async function saveStudentWork(enrollmentId: string, dayId: string, work: StudentWork): Promise<void> {
  const current = await getLessonRecord(enrollmentId, dayId)
  const { error } = await supabase
    .from('lesson_records')
    .upsert(
      {
        enrollment_id: enrollmentId,
        day_id: dayId,
        student_work: { ...current?.studentWork, ...work },
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'enrollment_id,day_id' },
    )
  if (error) throw new Error(error.message)
}

// ─── Lista del historial ──────────────────────────────────────────────────────

export interface HistoryEntry {
  dayId: string
  status: ContentStatus
  completedAt?: string
  bestScore?: number
  /** true si la clase completa está guardada. */
  saved: boolean
}

/** Días empezados o terminados, del más reciente al más antiguo. */
export async function getHistory(enrollmentId: string): Promise<HistoryEntry[]> {
  const [progress, records, quizzes] = await Promise.all([
    supabase
      .from('day_progress')
      .select('day_id, status, completed_at, unlocked_at')
      .eq('enrollment_id', enrollmentId)
      .in('status', ['completed', 'in_progress', 'needs_review']),
    supabase.from('lesson_records').select('day_id, content').eq('enrollment_id', enrollmentId),
    supabase.from('quiz_attempts').select('day_id, score').eq('enrollment_id', enrollmentId),
  ])
  if (progress.error) throw new Error(progress.error.message)
  if (records.error) throw new Error(records.error.message)
  if (quizzes.error) throw new Error(quizzes.error.message)

  const saved = new Set(
    (records.data ?? []).filter(r => Array.isArray(r.content) && r.content.length > 0).map(r => r.day_id as string),
  )
  const best = new Map<string, number>()
  for (const q of quizzes.data ?? []) best.set(q.day_id, Math.max(best.get(q.day_id) ?? 0, q.score))

  return (progress.data ?? [])
    .map((row): HistoryEntry => ({
      dayId: row.day_id,
      status: row.status,
      completedAt: row.completed_at ?? undefined,
      bestScore: best.get(row.day_id),
      saved: saved.has(row.day_id),
    }))
    .sort((a, b) => sortKey(b) - sortKey(a))
}

const LEVEL_ORDER: CEFRLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1']

/** Las clases en curso arriba; después, por nivel y día, de la última a la primera. */
function sortKey(e: HistoryEntry): number {
  const [, level, day] = e.dayId.split('-')
  const order = LEVEL_ORDER.indexOf(level.toUpperCase() as CEFRLevel) * 100 + Number(day)
  return (e.status === 'in_progress' ? 10_000 : 0) + order
}

/** Palabras guardadas de un día: lo que queda de las clases anteriores al historial. */
export async function getDayWords(enrollmentId: string, moduleId: string, dayNumber: number): Promise<Word[]> {
  const { data, error } = await supabase
    .from('word_status_records')
    .select('word_id, word_data')
    .eq('enrollment_id', enrollmentId)
  if (error) throw new Error(error.message)
  return (data ?? []).flatMap(row => {
    const w = resolveWord(row as { word_id: string; word_data: Word | null })
    return w && w.moduleId === moduleId && w.dayNumber === dayNumber ? [w] : []
  })
}

export async function getDayTask(enrollmentId: string, dayId: string) {
  const { data } = await supabase
    .from('tasks')
    .select('id, title, status, user_notes, verification_result')
    .eq('enrollment_id', enrollmentId)
    .eq('day_id', dayId)
    .maybeSingle()
  return data as { id: string; title: string; status: string; user_notes: string | null; verification_result: string | null } | null
}
