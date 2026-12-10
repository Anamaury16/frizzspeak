import { supabase } from '../../lib/supabase'
import type { EnrollmentStats, ModuleProgress, DayProgress, SkillProgress, StudySession, ErrorPattern } from '../../types'

export async function getEnrollmentStats(enrollmentId: string): Promise<EnrollmentStats> {
  const { data } = await supabase
    .from('enrollment_stats')
    .select('*')
    .eq('enrollment_id', enrollmentId)
    .maybeSingle()

  if (!data) return { totalXP: 0, currentStreak: 0, longestStreak: 0, totalStudyMinutes: 0, completedDays: 0, completedModules: 0 }

  return {
    totalXP: data.total_xp,
    currentStreak: data.current_streak,
    longestStreak: data.longest_streak,
    totalStudyMinutes: data.total_study_minutes,
    completedDays: data.completed_days,
    completedModules: data.completed_modules,
  }
}

export async function getModuleProgress(enrollmentId: string, moduleId: string): Promise<ModuleProgress | null> {
  const [{ data: modData }, { data: dayData }, { data: examData }] = await Promise.all([
    supabase.from('module_progress').select('*').eq('enrollment_id', enrollmentId).eq('module_id', moduleId).maybeSingle(),
    supabase.from('day_progress').select('*').eq('enrollment_id', enrollmentId).eq('module_id', moduleId),
    supabase.from('exam_attempts').select('*').eq('enrollment_id', enrollmentId).eq('module_id', moduleId),
  ])

  if (!modData) return null

  const dayProgress: Record<string, DayProgress> = {}
  for (const dp of dayData ?? []) {
    dayProgress[dp.day_id] = {
      enrollmentId: dp.enrollment_id,
      dayId: dp.day_id,
      status: dp.status,
      completedBlocks: dp.completed_blocks ?? [],
      quizAttempts: [],
      bestScore: dp.best_score ?? undefined,
      unlockedAt: dp.unlocked_at ?? undefined,
      completedAt: dp.completed_at ?? undefined,
    }
  }

  return {
    enrollmentId: modData.enrollment_id,
    moduleId: modData.module_id,
    status: modData.status,
    dayProgress,
    examAttempts: (examData ?? []).map(e => ({
      id: e.id,
      examId: e.exam_id,
      enrollmentId: e.enrollment_id,
      sectionScores: e.section_scores ?? {},
      totalScore: e.total_score,
      passed: e.passed,
      completedAt: e.completed_at,
      certificateId: e.certificate_id ?? undefined,
    })),
    unlockedAt: modData.unlocked_at ?? undefined,
    completedAt: modData.completed_at ?? undefined,
  }
}

export async function getSkills(enrollmentId: string): Promise<SkillProgress[]> {
  const { data: stats } = await supabase
    .from('enrollment_stats')
    .select('completed_days, completed_modules')
    .eq('enrollment_id', enrollmentId)
    .maybeSingle()

  const base = (stats?.completed_days ?? 0) > 5 ? 65 : 35

  return [
    { skill: 'reading',    score: Math.min(95, base + 15), label: 'Lectura' },
    { skill: 'listening',  score: Math.min(95, base + 5),  label: 'Comprensión oral' },
    { skill: 'grammar',    score: Math.min(95, base + 10), label: 'Gramática' },
    { skill: 'vocabulary', score: Math.min(95, base + 20), label: 'Vocabulario' },
    { skill: 'writing',    score: Math.min(95, base),      label: 'Escritura' },
  ]
}

export async function getStudySessions(enrollmentId: string, days: number): Promise<StudySession[]> {
  const since = new Date()
  since.setDate(since.getDate() - days)

  const { data } = await supabase
    .from('study_sessions')
    .select('date, minutes')
    .eq('enrollment_id', enrollmentId)
    .gte('date', since.toISOString().split('T')[0])
    .order('date')

  return (data ?? []).map(s => ({ date: s.date, minutes: s.minutes }))
}

export async function getErrorPatterns(_enrollmentId: string): Promise<ErrorPattern[]> {
  return [
    { type: 'Tiempos verbales', count: 8, example: 'I goed → I went',           practiceAction: 'Repasar verbos irregulares' },
    { type: 'Preposiciones',    count: 5, example: 'at Monday → on Monday',      practiceAction: 'Juego de preposiciones' },
    { type: 'Artículos',        count: 4, example: 'I am teacher → I am a teacher', practiceAction: 'Ejercicios de artículos' },
  ]
}

export async function getQuizHistory(enrollmentId: string): Promise<{ date: string; dayTitle: string; score: number; passed: boolean; attempts: number }[]> {
  const { data } = await supabase
    .from('quiz_attempts')
    .select('day_id, score, passed, completed_at')
    .eq('enrollment_id', enrollmentId)
    .order('completed_at', { ascending: false })
    .limit(20)

  return (data ?? []).map(q => ({
    date: q.completed_at.split('T')[0],
    dayTitle: q.day_id,
    score: q.score,
    passed: q.passed,
    attempts: 1,
  }))
}
