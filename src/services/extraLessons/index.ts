import { supabase } from '../../lib/supabase'
import type { CEFRLevel } from '../../types'
import { articles, infinitive, prepositions, presents } from './grammar1'
import { conditionals, countables, pastSimple, presentPerfect } from './grammar2'
import { directions, email, numbers } from './practical'
import type { ExtraLesson } from './types'

export type { ExtraLesson, LessonExercise, LessonSection, LessonCategory } from './types'

const LEVEL_ORDER: CEFRLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1']

/** Ordenadas por nivel para que se vean de lo más fácil a lo más difícil. */
export const EXTRA_LESSONS: ExtraLesson[] = [
  articles, prepositions, presents, pastSimple, countables, infinitive, presentPerfect, conditionals,
  numbers, directions, email,
].sort((a, b) => LEVEL_ORDER.indexOf(a.level) - LEVEL_ORDER.indexOf(b.level))

export function getExtraLesson(id: string): ExtraLesson | undefined {
  return EXTRA_LESSONS.find(l => l.id === id)
}

/** XP por terminar una lección extra por primera vez. */
export const EXTRA_LESSON_XP = 30

export interface ExtraLessonProgress {
  lessonId: string
  bestScore: number
  completedAt: string
}

export async function getExtraLessonProgress(enrollmentId: string): Promise<Map<string, ExtraLessonProgress>> {
  const { data, error } = await supabase
    .from('extra_lesson_progress')
    .select('lesson_id, best_score, completed_at')
    .eq('enrollment_id', enrollmentId)
  if (error) throw new Error(error.message)
  return new Map((data ?? []).map(r => [r.lesson_id, { lessonId: r.lesson_id, bestScore: r.best_score, completedAt: r.completed_at }]))
}

/** Guarda la mejor nota. Devuelve la XP ganada (solo la primera vez). */
export async function saveExtraLessonResult(enrollmentId: string, lessonId: string, score: number): Promise<number> {
  const { data: current, error } = await supabase
    .from('extra_lesson_progress')
    .select('best_score')
    .eq('enrollment_id', enrollmentId)
    .eq('lesson_id', lessonId)
    .maybeSingle()
  if (error) throw new Error(error.message)

  if (current && current.best_score >= score) return 0
  const { error: saveError } = await supabase.from('extra_lesson_progress').upsert(
    { enrollment_id: enrollmentId, lesson_id: lessonId, best_score: score, completed_at: new Date().toISOString() },
    { onConflict: 'enrollment_id,lesson_id' },
  )
  if (saveError) throw new Error(saveError.message)
  if (current) return 0

  const { error: xpError } = await supabase.rpc('increment_xp', { p_enrollment_id: enrollmentId, p_xp: EXTRA_LESSON_XP })
  if (xpError) throw new Error(xpError.message)
  return EXTRA_LESSON_XP
}
