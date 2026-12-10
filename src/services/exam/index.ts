import { supabase } from '../../lib/supabase'
import { generateExamContent } from '../../lib/ai/exam'
import { correctGrammar } from '../../lib/ai/grammar'
import { cleanQuestions, isCorrectAnswer, type SimpleQuestion } from '../../lib/grading'
import type { CEFRLevel, Enrollment, ExamSection, Module, User } from '../../types'
import { moduleIdFor, nextLevel } from '../curriculum'
import { getEnrollmentStats, refreshStats } from '../progress'

export const EXAM_PASSING_SCORE = 80
export const EXAM_MIN_SECTION_SCORE = 70

export type ExamQuestion = SimpleQuestion | { id: string; type: 'open'; prompt: string; minWords: number }

export interface ExamSectionContent {
  id: ExamSection
  questions: ExamQuestion[]
  /** Texto para leer (lectura) o para escuchar (escucha). */
  text?: string
  intro?: string
}

const MIN_QUESTIONS = 3

// ─── Generar ──────────────────────────────────────────────────────────────────

export async function createExam(module: Module): Promise<ExamSectionContent[]> {
  const lessons = module.days.filter(d => !d.isReviewDay)
  const exam = await generateExamContent(module.level, lessons.map(d => d.topic), lessons.map(d => d.grammarFocus))

  const closed = (id: ExamSection, questions: typeof exam.grammar): SimpleQuestion[] => {
    const valid = cleanQuestions(questions, id)
    if (valid.length < MIN_QUESTIONS) throw new Error(`La sección ${id} del examen llegó incompleta`)
    return valid
  }
  if (exam.simulation.questions.length === 0) throw new Error('La simulación del examen llegó vacía')

  return [
    { id: 'reading', text: exam.reading.text, questions: closed('reading', exam.reading.questions) },
    { id: 'listening', text: exam.listening.script, questions: closed('listening', exam.listening.questions) },
    { id: 'grammar', questions: closed('grammar', exam.grammar) },
    { id: 'vocabulary', questions: closed('vocabulary', exam.vocabulary) },
    {
      id: 'writing',
      questions: [{ id: 'writing-1', type: 'open', prompt: exam.writing.prompt, minWords: exam.writing.minWords }],
    },
    {
      id: 'simulation',
      intro: exam.simulation.scenario,
      questions: exam.simulation.questions.map((prompt, i) => ({
        id: `simulation-${i + 1}`, type: 'open', prompt, minWords: 4,
      })),
    },
  ]
}

// ─── Calificar ────────────────────────────────────────────────────────────────

const countWords = (text: string) => text.trim().split(/\s+/).filter(Boolean).length

async function gradeOpen(questions: ExamQuestion[], answers: Record<string, string>, level: CEFRLevel): Promise<number> {
  const open = questions.flatMap(q => (q.type === 'open' ? [q] : []))
  const text = open.map(q => answers[q.id]?.trim() ?? '').filter(Boolean).join('\n')
  if (!text) return 0

  // Responder a medias baja la nota en proporción a lo que falta.
  const completeness = open.reduce((sum, q) => sum + Math.min(1, countWords(answers[q.id] ?? '') / q.minWords), 0) / open.length
  const { score } = await correctGrammar(text.slice(0, 5000), level)
  return Math.round(score * completeness)
}

export async function gradeExam(
  sections: ExamSectionContent[],
  answers: Record<string, string>,
  level: CEFRLevel,
): Promise<Record<ExamSection, number>> {
  const scores = await Promise.all(sections.map(async ({ id, questions }): Promise<[ExamSection, number]> => {
    if (questions.some(q => q.type === 'open')) return [id, await gradeOpen(questions, answers, level)]
    const correct = questions.filter(q => q.type !== 'open' && isCorrectAnswer(q, answers[q.id])).length
    return [id, Math.round((correct / questions.length) * 100)]
  }))
  return Object.fromEntries(scores) as Record<ExamSection, number>
}

export function summarize(scores: Record<ExamSection, number>): { total: number; passed: boolean } {
  const values = Object.values(scores)
  const total = Math.round(values.reduce((a, b) => a + b, 0) / values.length)
  return { total, passed: total >= EXAM_PASSING_SCORE && values.every(v => v >= EXAM_MIN_SECTION_SCORE) }
}

// ─── Guardar ──────────────────────────────────────────────────────────────────

function check(error: { message: string } | null) {
  if (error) throw new Error(error.message)
}

async function issueCertificate(
  user: User,
  enrollment: Enrollment,
  level: CEFRLevel | 'final',
  scores: Record<ExamSection, number>,
  total: number,
): Promise<string> {
  const existing = await supabase
    .from('certificates').select('id').eq('enrollment_id', enrollment.id).eq('level', level).limit(1).maybeSingle()
  check(existing.error)
  if (existing.data) return existing.data.id

  const stats = await getEnrollmentStats(enrollment.id)
  const { data, error } = await supabase
    .from('certificates')
    .insert({
      enrollment_id: enrollment.id,
      user_id: user.id,
      user_full_name: user.fullName,
      language: enrollment.language,
      level,
      exam_score: total,
      section_scores: scores,
      study_hours: Math.round(stats.totalStudyMinutes / 60),
      completed_days: stats.completedDays,
    })
    .select('id')
    .single()
  if (error) throw new Error(error.message)
  return data.id
}

/** Guarda el intento y, si aprobó, emite el certificado y abre el siguiente nivel. */
export async function saveExamResult(
  user: User,
  enrollment: Enrollment,
  level: CEFRLevel,
  scores: Record<ExamSection, number>,
): Promise<void> {
  const { total, passed } = summarize(scores)
  const moduleId = moduleIdFor(level)
  const now = new Date().toISOString()
  let certificateId: string | null = null

  if (passed) {
    certificateId = await issueCertificate(user, enrollment, level, scores, total)
    if (level === 'C1') await issueCertificate(user, enrollment, 'final', scores, total)

    check((await supabase.from('module_progress').upsert(
      { enrollment_id: enrollment.id, module_id: moduleId, status: 'completed', completed_at: now },
      { onConflict: 'enrollment_id,module_id' },
    )).error)

    const next = nextLevel(level)
    if (next && level === enrollment.currentLevel) {
      check((await supabase.from('module_progress').upsert(
        { enrollment_id: enrollment.id, module_id: moduleIdFor(next), status: 'available', unlocked_at: now },
        { onConflict: 'enrollment_id,module_id' },
      )).error)
      check((await supabase.from('enrollments').update({
        current_level: next, current_module_id: moduleIdFor(next), current_day_number: 1, updated_at: now,
      }).eq('id', enrollment.id)).error)
    }
  }

  check((await supabase.from('exam_attempts').insert({
    enrollment_id: enrollment.id,
    exam_id: `exam-${level.toLowerCase()}`,
    module_id: moduleId,
    section_scores: scores,
    total_score: total,
    passed,
    certificate_id: certificateId,
  })).error)
  await refreshStats(enrollment.id)
}
