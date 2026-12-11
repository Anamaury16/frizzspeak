import { supabase } from '../../lib/supabase'
import { addDays, daysBetween, localDate } from '../../lib/dates'
import type {
  ContentStatus, DayProgress, Enrollment, EnrollmentStats, ErrorPattern, ExamAttempt, ExamSection,
  ModuleProgress, QuizAnswer, SkillProgress, StudyMode, StudySession,
} from '../../types'
import { deriveDayStatuses, getDay, getModule, LEVELS } from '../curriculum'

export const DAY_XP = 50

function check(error: { message: string } | null) {
  if (error) throw new Error(error.message)
}

// ─── Estadísticas ─────────────────────────────────────────────────────────────

export async function getEnrollmentStats(enrollmentId: string): Promise<EnrollmentStats> {
  const { data, error } = await supabase
    .from('enrollment_stats')
    .select('*')
    .eq('enrollment_id', enrollmentId)
    .maybeSingle()
  check(error)

  if (!data) return { totalXP: 0, currentStreak: 0, longestStreak: 0, totalStudyMinutes: 0, completedDays: 0, completedModules: 0 }

  // La racha guardada caduca si ayer no se estudió.
  const alive = data.last_study_date !== null && data.last_study_date >= localDate(addDays(new Date(), -1))

  return {
    totalXP: data.total_xp,
    currentStreak: alive ? data.current_streak : 0,
    longestStreak: data.longest_streak,
    totalStudyMinutes: data.total_study_minutes,
    completedDays: data.completed_days,
    completedModules: data.completed_modules,
  }
}

/** Días seguidos que terminan en `dates[0]`. Espera fechas únicas, de nueva a vieja. */
function countStreak(dates: string[]): number {
  let streak = 0
  for (const date of dates) {
    const expected = localDate(addDays(new Date(`${dates[0]}T00:00:00`), -streak))
    if (date !== expected) break
    streak++
  }
  return streak
}

/** Recalcula los totales a partir de los registros, para que nunca se desfasen. */
export async function refreshStats(enrollmentId: string): Promise<void> {
  const [days, modules, sessions, current] = await Promise.all([
    supabase.from('day_progress').select('*', { count: 'exact', head: true }).eq('enrollment_id', enrollmentId).eq('status', 'completed'),
    supabase.from('module_progress').select('*', { count: 'exact', head: true }).eq('enrollment_id', enrollmentId).eq('status', 'completed'),
    supabase.from('study_sessions').select('date, minutes').eq('enrollment_id', enrollmentId).order('date', { ascending: false }),
    supabase.from('enrollment_stats').select('longest_streak').eq('enrollment_id', enrollmentId).maybeSingle(),
  ])
  for (const r of [days, modules, sessions, current]) check(r.error)

  const dates = (sessions.data ?? []).map(s => s.date as string)
  const streak = countStreak(dates)

  const { error } = await supabase.from('enrollment_stats').upsert({
    enrollment_id: enrollmentId,
    completed_days: days.count ?? 0,
    completed_modules: modules.count ?? 0,
    total_study_minutes: (sessions.data ?? []).reduce((sum, s) => sum + (s.minutes as number), 0),
    current_streak: streak,
    longest_streak: Math.max(streak, current.data?.longest_streak ?? 0),
    last_study_date: dates[0] ?? null,
    updated_at: new Date().toISOString(),
  }, { onConflict: 'enrollment_id' })
  check(error)
}

/** Suma minutos al día de hoy. Con 0 minutos también marca el día como estudiado. */
export async function logStudyMinutes(enrollmentId: string, minutes: number): Promise<void> {
  const date = localDate()
  const { data, error } = await supabase
    .from('study_sessions')
    .select('minutes')
    .eq('enrollment_id', enrollmentId)
    .eq('date', date)
    .maybeSingle()
  check(error)

  const { error: saveError } = await supabase.from('study_sessions').upsert({
    enrollment_id: enrollmentId,
    date,
    minutes: (data?.minutes ?? 0) + minutes,
  }, { onConflict: 'enrollment_id,date' })
  check(saveError)
}

// ─── Módulos y días ───────────────────────────────────────────────────────────

function mapExamAttempt(row: Record<string, unknown>): ExamAttempt {
  return {
    id: row.id as string,
    examId: row.exam_id as string,
    enrollmentId: row.enrollment_id as string,
    sectionScores: (row.section_scores ?? {}) as Record<ExamSection, number>,
    totalScore: row.total_score as number,
    passed: row.passed as boolean,
    completedAt: row.completed_at as string,
    certificateId: (row.certificate_id as string | null) ?? undefined,
  }
}

export async function getModuleProgress(enrollment: Enrollment, moduleId: string): Promise<ModuleProgress | null> {
  const module = getModule(moduleId)
  if (!module) return null

  const [mod, days, exams, quizzes, tasks] = await Promise.all([
    supabase.from('module_progress').select('*').eq('enrollment_id', enrollment.id).eq('module_id', moduleId).maybeSingle(),
    supabase.from('day_progress').select('*').eq('enrollment_id', enrollment.id).eq('module_id', moduleId),
    supabase.from('exam_attempts').select('*').eq('enrollment_id', enrollment.id).eq('module_id', moduleId).order('completed_at'),
    supabase.from('quiz_attempts').select('*').eq('enrollment_id', enrollment.id).in('day_id', module.days.map(d => d.id)).order('completed_at'),
    supabase.from('tasks').select('*', { count: 'exact', head: true }).eq('enrollment_id', enrollment.id).eq('status', 'pending'),
  ])
  for (const r of [mod, days, exams, quizzes, tasks]) check(r.error)
  const pendingTasks = tasks.count ?? 0

  const rows = new Map((days.data ?? []).map(d => [d.day_id as string, d]))
  const statuses = deriveDayStatuses(
    module,
    enrollment.currentLevel,
    Object.fromEntries([...rows].map(([id, d]) => [id, d.status as ContentStatus])),
    pendingTasks,
  )

  const dayProgress: Record<string, DayProgress> = {}
  for (const day of module.days) {
    const row = rows.get(day.id)
    dayProgress[day.id] = {
      enrollmentId: enrollment.id,
      dayId: day.id,
      status: statuses[day.id],
      completedBlocks: row?.completed_blocks ?? [],
      quizAttempts: (quizzes.data ?? []).filter(q => q.day_id === day.id).map(q => ({
        id: q.id,
        quizId: q.quiz_id,
        enrollmentId: q.enrollment_id,
        answers: q.answers ?? [],
        score: q.score,
        passed: q.passed,
        completedAt: q.completed_at,
      })),
      bestScore: row?.best_score ?? undefined,
      unlockedAt: row?.unlocked_at ?? undefined,
      completedAt: row?.completed_at ?? undefined,
    }
  }

  const isOpen = LEVELS.indexOf(module.level) <= LEVELS.indexOf(enrollment.currentLevel)
  return {
    enrollmentId: enrollment.id,
    moduleId,
    status: (mod.data?.status as ContentStatus | undefined) ?? (isOpen ? 'available' : 'locked'),
    dayProgress,
    examAttempts: (exams.data ?? []).map(mapExamAttempt),
    pendingTasks,
    unlockedAt: mod.data?.unlocked_at ?? undefined,
    completedAt: mod.data?.completed_at ?? undefined,
  }
}

/** Requisitos para presentar el examen de nivel. */
export function examRequirements(progress: ModuleProgress): { label: string; met: boolean }[] {
  const days = Object.values(progress.dayProgress)
  const done = days.filter(d => d.status === 'completed').length
  return [
    { label: `${days.length} días completados (llevas ${done})`, met: days.length > 0 && done === days.length },
    {
      label: progress.pendingTasks === 0 ? 'Tareas al día' : `Tareas al día (te ${progress.pendingTasks === 1 ? 'falta 1' : `faltan ${progress.pendingTasks}`})`,
      met: progress.pendingTasks === 0,
    },
  ]
}

/** Guarda por dónde va la clase para poder retomarla. No toca un día ya completado. */
export async function saveBlockProgress(enrollmentId: string, dayId: string, completedBlocks: string[]): Promise<void> {
  const { data, error } = await supabase
    .from('day_progress')
    .select('status')
    .eq('enrollment_id', enrollmentId)
    .eq('day_id', dayId)
    .maybeSingle()
  check(error)
  if (data?.status === 'completed') return

  const { error: saveError } = await supabase.from('day_progress').upsert({
    enrollment_id: enrollmentId,
    day_id: dayId,
    module_id: getDay(dayId)?.moduleId,
    status: 'in_progress',
    completed_blocks: completedBlocks,
  }, { onConflict: 'enrollment_id,day_id' })
  check(saveError)
}

/** Completa un día. Devuelve el XP ganado: 0 si ya estaba completado. */
export async function completeDay(enrollment: Enrollment, dayId: string): Promise<number> {
  const day = getDay(dayId)
  const module = day && getModule(day.moduleId)
  if (!day || !module) throw new Error(`Día desconocido: ${dayId}`)

  const [existing, best] = await Promise.all([
    supabase.from('day_progress').select('status').eq('enrollment_id', enrollment.id).eq('day_id', dayId).maybeSingle(),
    supabase.from('quiz_attempts').select('score').eq('enrollment_id', enrollment.id).eq('day_id', dayId).order('score', { ascending: false }).limit(1).maybeSingle(),
  ])
  check(existing.error)
  check(best.error)
  const alreadyDone = existing.data?.status === 'completed'

  const now = new Date().toISOString()
  const { error } = await supabase.from('day_progress').upsert({
    enrollment_id: enrollment.id,
    day_id: dayId,
    module_id: day.moduleId,
    status: 'completed',
    completed_blocks: day.blocks.map(b => b.id),
    best_score: best.data?.score ?? null,
    ...(alreadyDone ? {} : { completed_at: now }),
  }, { onConflict: 'enrollment_id,day_id' })
  check(error)

  const next = Math.min(day.dayNumber + 1, module.totalDays)
  if (module.level === enrollment.currentLevel && next > enrollment.currentDayNumber) {
    const { error: enrollmentError } = await supabase
      .from('enrollments')
      .update({ current_day_number: next, updated_at: now })
      .eq('id', enrollment.id)
    check(enrollmentError)
  }

  await refreshStats(enrollment.id)
  if (alreadyDone) return 0
  const { error: xpError } = await supabase.rpc('increment_xp', { p_enrollment_id: enrollment.id, p_xp: DAY_XP })
  check(xpError)
  return DAY_XP
}

// ─── Plan según la modalidad ──────────────────────────────────────────────────

const DAYS_PER_LESSON: Record<StudyMode, number> = { intensive: 1, semi_intensive: 2, extended: 7 / 3 }

export const MODE_LABELS: Record<StudyMode, string> = {
  intensive: 'Intensiva',
  semi_intensive: 'Semi-intensiva',
  extended: 'Extendida',
}

/** Fecha en que toca cada día (1-6) del nivel que empezó en `levelStart`. */
export function plannedDate(levelStart: string, mode: StudyMode, dayNumber: number): Date {
  return addDays(new Date(levelStart), Math.floor((dayNumber - 1) * DAYS_PER_LESSON[mode]))
}

/** Día del nivel en que debería ir hoy quien sigue el plan. */
export function expectedDay(levelStart: string, mode: StudyMode, totalDays = 6): number {
  const elapsed = Math.max(0, daysBetween(new Date(levelStart), new Date()))
  let day = 1
  while (day < totalDays && Math.floor(day * DAYS_PER_LESSON[mode]) <= elapsed) day++
  return day
}

// ─── Evaluaciones ─────────────────────────────────────────────────────────────

export const QUIZ_PASSING_SCORE = 80

export async function saveQuizAttempt(enrollmentId: string, dayId: string, answers: QuizAnswer[], score: number): Promise<void> {
  const { error } = await supabase.from('quiz_attempts').insert({
    enrollment_id: enrollmentId,
    quiz_id: getDay(dayId)?.quiz?.id ?? `quiz-${dayId}`,
    day_id: dayId,
    answers,
    score,
    passed: score >= QUIZ_PASSING_SCORE,
  })
  check(error)
}

export async function getQuizHistory(enrollmentId: string): Promise<{ date: string; dayTitle: string; score: number; passed: boolean; attempts: number }[]> {
  const { data, error } = await supabase
    .from('quiz_attempts')
    .select('day_id, score, passed, completed_at')
    .eq('enrollment_id', enrollmentId)
    .order('completed_at')
  check(error)

  const attempts: Record<string, number> = {}
  return (data ?? []).map(q => {
    attempts[q.day_id] = (attempts[q.day_id] ?? 0) + 1
    return {
      date: localDate(new Date(q.completed_at)),
      dayTitle: getDay(q.day_id)?.title ?? q.day_id,
      score: q.score as number,
      passed: q.passed as boolean,
      attempts: attempts[q.day_id],
    }
  }).reverse().slice(0, 20)
}

/** Temas con más fallos en las evaluaciones recientes. */
export async function getErrorPatterns(enrollmentId: string): Promise<ErrorPattern[]> {
  const { data, error } = await supabase
    .from('quiz_attempts')
    .select('day_id, answers')
    .eq('enrollment_id', enrollmentId)
    .order('completed_at', { ascending: false })
    .limit(30)
  check(error)

  const byDay = new Map<string, ErrorPattern>()
  for (const attempt of data ?? []) {
    if (!Array.isArray(attempt.answers)) continue
    for (const a of attempt.answers as QuizAnswer[]) {
      if (a.correct) continue
      const day = getDay(attempt.day_id)
      const pattern = byDay.get(attempt.day_id) ?? {
        type: day?.title ?? attempt.day_id,
        count: 0,
        example: `${a.prompt} → ${a.expected}`,
        practiceAction: day?.grammarFocus ?? '',
        dayId: attempt.day_id,
      }
      pattern.count++
      byDay.set(attempt.day_id, pattern)
    }
  }
  return [...byDay.values()].sort((a, b) => b.count - a.count).slice(0, 5)
}

const SKILL_LABELS: Record<SkillProgress['skill'], string> = {
  reading: 'Lectura',
  listening: 'Comprensión oral',
  grammar: 'Gramática',
  vocabulary: 'Vocabulario',
  writing: 'Escritura',
}

/** Habilidades según el último examen de nivel; vacío si aún no hay ninguno. */
export async function getSkills(enrollmentId: string): Promise<SkillProgress[]> {
  const { data, error } = await supabase
    .from('exam_attempts')
    .select('section_scores')
    .eq('enrollment_id', enrollmentId)
    .order('completed_at', { ascending: false })
    .limit(1)
    .maybeSingle()
  check(error)
  if (!data) return []

  const scores = data.section_scores as Partial<Record<ExamSection, number>>
  return (Object.keys(SKILL_LABELS) as SkillProgress['skill'][]).map(skill => ({
    skill,
    score: scores[skill] ?? 0,
    label: SKILL_LABELS[skill],
  }))
}

/** Minutos de cada uno de los últimos `days` días, incluidos los de 0. */
export async function getStudySessions(enrollmentId: string, days: number): Promise<StudySession[]> {
  const dates = Array.from({ length: days }, (_, i) => localDate(addDays(new Date(), i - days + 1)))
  const { data, error } = await supabase
    .from('study_sessions')
    .select('date, minutes')
    .eq('enrollment_id', enrollmentId)
    .gte('date', dates[0])
  check(error)
  const minutes = new Map((data ?? []).map(s => [s.date as string, s.minutes as number]))
  return dates.map(date => ({ date, minutes: minutes.get(date) ?? 0 }))
}

/** El día no se puede empezar solo porque hay tareas pendientes. */
export function blockedByTasks(progress: ModuleProgress | null, dayId: string): boolean {
  if (!progress || progress.pendingTasks === 0) return false
  const day = progress.dayProgress[dayId]
  if (day?.status !== 'locked') return false
  const ids = Object.keys(progress.dayProgress)
  const previous = progress.dayProgress[ids[ids.indexOf(dayId) - 1]]
  return !previous || previous.status === 'completed'
}
