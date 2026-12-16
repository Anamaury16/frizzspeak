import { supabase } from '../../lib/supabase'
import { explainExamMistakes, generateExamContent, type ExamFeedback } from '../../lib/ai/exam'
import { correctGrammar, type GrammarCorrection } from '../../lib/ai/grammar'
import { cleanQuestions, isCorrectAnswer, type SimpleQuestion } from '../../lib/grading'
import type { CEFRLevel, Enrollment, ExamSection, Module, SpanishHelpLevel, User } from '../../types'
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

/** Una pregunta del examen con lo que respondió el estudiante. */
export interface ReviewItem {
  id: string
  type: ExamQuestion['type']
  prompt: string
  options?: string[]
  studentAnswer: string
  /** Solo en preguntas cerradas. */
  correctAnswer?: string
  correct?: boolean
  /** Explicación de la IA cuando la respuesta está mal. */
  explanation?: string
}

export interface ReviewSection {
  id: ExamSection
  text?: string
  intro?: string
  items: ReviewItem[]
  /** Corrección de lo escrito, en escritura y simulación. */
  correction?: GrammarCorrection
}

export interface ExamReview {
  sections: ReviewSection[]
  feedback?: Pick<ExamFeedback, 'summary' | 'studyTips'>
}

export interface GradedExam {
  scores: Record<ExamSection, number>
  review: ExamReview
}

const countWords = (text: string) => text.trim().split(/\s+/).filter(Boolean).length

async function gradeOpen(
  questions: ExamQuestion[],
  answers: Record<string, string>,
  level: CEFRLevel,
  help: SpanishHelpLevel,
): Promise<{ score: number; correction?: GrammarCorrection }> {
  const open = questions.flatMap(q => (q.type === 'open' ? [q] : []))
  const text = open.map(q => answers[q.id]?.trim() ?? '').filter(Boolean).join('\n')
  if (!text) return { score: 0 }

  // Responder a medias baja la nota en proporción a lo que falta.
  const completeness = open.reduce((sum, q) => sum + Math.min(1, countWords(answers[q.id] ?? '') / q.minWords), 0) / open.length
  const correction = await correctGrammar(text.slice(0, 5000), level, help)
  return { score: Math.round(correction.score * completeness), correction }
}

export async function gradeExam(
  sections: ExamSectionContent[],
  answers: Record<string, string>,
  level: CEFRLevel,
  help: SpanishHelpLevel = 'lots',
): Promise<GradedExam> {
  const graded = await Promise.all(sections.map(async (section): Promise<ReviewSection & { score: number }> => {
    const { id, questions, text, intro } = section
    const items: ReviewItem[] = questions.map(q => ({
      id: q.id,
      type: q.type,
      prompt: q.prompt,
      options: q.type === 'multiple_choice' ? q.options : undefined,
      studentAnswer: answers[q.id]?.trim() ?? '',
      ...(q.type === 'open' ? {} : { correctAnswer: q.correctAnswer, correct: isCorrectAnswer(q, answers[q.id]) }),
    }))
    if (questions.some(q => q.type === 'open')) {
      const { score, correction } = await gradeOpen(questions, answers, level, help)
      return { id, text, intro, items, correction, score }
    }
    const correct = items.filter(i => i.correct).length
    return { id, text, intro, items, score: Math.round((correct / questions.length) * 100) }
  }))

  const scores = Object.fromEntries(graded.map(s => [s.id, s.score])) as Record<ExamSection, number>
  const reviewSections: ReviewSection[] = graded.map(({ score: _score, ...rest }) => rest)
  const feedback = await explainMistakes(reviewSections, scores, level, help)
  return { scores, review: { sections: reviewSections, feedback } }
}

/** La IA explica cada error y resume qué repasar. Si falla, el examen se guarda igual. */
async function explainMistakes(
  sections: ReviewSection[],
  scores: Record<ExamSection, number>,
  level: CEFRLevel,
  help: SpanishHelpLevel,
): Promise<ExamReview['feedback']> {
  const mistakes = sections.flatMap(s => s.items.filter(i => i.correct === false).map(i => ({
    id: i.id,
    section: s.id,
    prompt: i.prompt.slice(0, 600),
    options: i.options?.slice(0, 6).map(o => o.slice(0, 200)),
    studentAnswer: i.studentAnswer.slice(0, 300),
    correctAnswer: (i.correctAnswer ?? '').slice(0, 300),
    context: s.text?.slice(0, 1500),
  }))).slice(0, 30)
  const writingFeedback = sections.flatMap(s => (s.correction ? [s.correction.overallFeedback.slice(0, 500)] : []))
  try {
    const result = await explainExamMistakes({ level, help, sectionScores: scores, mistakes, writingFeedback })
    const byId = new Map(result.items.map(i => [i.id, i.explanation]))
    for (const s of sections) for (const i of s.items) if (i.correct === false) i.explanation = byId.get(i.id)
    return { summary: result.summary, studyTips: result.studyTips }
  } catch (err) {
    console.error('Sin explicaciones del examen:', err)
    return undefined
  }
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
  review?: ExamReview,
): Promise<string> {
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

  const attempt = await supabase.from('exam_attempts').insert({
    enrollment_id: enrollment.id,
    exam_id: `exam-${level.toLowerCase()}`,
    module_id: moduleId,
    section_scores: scores,
    total_score: total,
    passed,
    certificate_id: certificateId,
    review: review ?? null,
  }).select('id').single()
  check(attempt.error)
  await refreshStats(enrollment.id)
  return attempt.data!.id as string
}

// ─── Revisar ──────────────────────────────────────────────────────────────────

export interface ExamAttempt {
  id: string
  moduleId: string
  level: CEFRLevel
  scores: Record<ExamSection, number>
  total: number
  passed: boolean
  completedAt: string
  review: ExamReview | null
}

function mapAttempt(row: Record<string, unknown>): ExamAttempt {
  const moduleId = row.module_id as string
  return {
    id: row.id as string,
    moduleId,
    level: moduleId.replace('mod-', '').toUpperCase() as CEFRLevel,
    scores: row.section_scores as Record<ExamSection, number>,
    total: row.total_score as number,
    passed: row.passed as boolean,
    completedAt: row.completed_at as string,
    review: (row.review as ExamReview | null) ?? null,
  }
}

/** Intentos de examen, del más reciente al más antiguo (sin el detalle). */
export async function getExamAttempts(enrollmentId: string, moduleId?: string): Promise<ExamAttempt[]> {
  let query = supabase
    .from('exam_attempts')
    .select('id, module_id, section_scores, total_score, passed, completed_at')
    .eq('enrollment_id', enrollmentId)
    .order('completed_at', { ascending: false })
  if (moduleId) query = query.eq('module_id', moduleId)
  const { data, error } = await query
  check(error)
  return (data ?? []).map(r => mapAttempt({ ...r, review: null }))
}

export async function getExamAttempt(id: string): Promise<ExamAttempt | null> {
  const { data, error } = await supabase.from('exam_attempts').select('*').eq('id', id).maybeSingle()
  check(error)
  return data ? mapAttempt(data) : null
}
