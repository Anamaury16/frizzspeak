import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import AppBrand from '../../components/ui/AppBrand'
import AudioPlayer from '../../components/ui/AudioPlayer'
import LevelUpModal from '../../components/ui/LevelUpModal'
import { ExitConfirmModal } from '../../components/layout/FocusLayout'
import { useToast } from '../../contexts/ToastContext'
import { useAuth, useEnrollment } from '../../contexts/AuthContext'
import { speechSupported } from '../../lib/speech'
import { getModule, nextLevel } from '../../services/curriculum'
import { examRequirements, getModuleProgress } from '../../services/progress'
import {
  createExam, EXAM_MIN_SECTION_SCORE, EXAM_PASSING_SCORE, getExamAttempts, gradeExam, saveExamResult, summarize,
  type ExamAttempt, type ExamQuestion, type ExamSectionContent, type GradedExam,
} from '../../services/exam'
import type { ExamSection, ModuleProgress } from '../../types'

// ─── Types ────────────────────────────────────────────────────────────────────

type ExamStatus = 'idle' | 'preparing' | 'taking' | 'grading' | 'grading_failed' | 'results'

interface SectionMeta {
  id: ExamSection
  label: string
  icon: string
  minutes: number
}

const SECTIONS: SectionMeta[] = [
  { id: 'reading', label: 'Lectura', icon: '📖', minutes: 15 },
  { id: 'listening', label: 'Escucha', icon: '🎧', minutes: 15 },
  { id: 'grammar', label: 'Gramática', icon: '📝', minutes: 20 },
  { id: 'vocabulary', label: 'Vocabulario', icon: '🔤', minutes: 15 },
  { id: 'writing', label: 'Escritura', icon: '✍️', minutes: 15 },
  { id: 'simulation', label: 'Simulación', icon: '💬', minutes: 10 },
]

const EXAM_SECONDS = 90 * 60

// ─── Helper: format seconds ───────────────────────────────────────────────────

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

// ─── Sub-components ──────────────────────────────────────────────────────────

function SectionTab({
  section,
  index,
  currentIndex,
  completed,
  onClick,
}: {
  section: SectionMeta
  index: number
  currentIndex: number
  completed: boolean
  onClick: () => void
}) {
  const isCurrent = index === currentIndex
  const isPast = index < currentIndex || completed
  const isClickable = isPast || isCurrent

  return (
    <button
      onClick={isClickable ? onClick : undefined}
      disabled={!isClickable}
      className={[
        'flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold transition-all whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-glacier/50',
        isCurrent
          ? 'bg-glacier text-white shadow-sm'
          : isPast
            ? 'bg-green-100 text-green-700 hover:bg-green-200'
            : 'bg-ice text-night/40 cursor-not-allowed opacity-60',
      ].join(' ')}
    >
      <span>{section.icon}</span>
      <span>{section.label}</span>
      {isPast && !isCurrent && <span className="text-green-500">✓</span>}
      {isCurrent && <span className="text-white/80">●</span>}
    </button>
  )
}

function QuestionRenderer({
  question,
  answer,
  onAnswer,
}: {
  question: ExamQuestion
  answer: string
  onAnswer: (val: string) => void
}) {
  if (question.type === 'multiple_choice' || question.type === 'true_false') {
    const opts = question.type === 'true_false'
      ? [{ value: 'true', label: 'Verdadero' }, { value: 'false', label: 'Falso' }]
      : (question.options ?? []).map(o => ({ value: o, label: o }))
    return (
      <div className="flex flex-col gap-3">
        {opts.map(opt => (
          <button
            key={opt.value}
            onClick={() => onAnswer(opt.value)}
            className={[
              'w-full text-left px-4 py-3 rounded-xl border text-sm font-medium transition-all focus:outline-none focus:ring-2 focus:ring-glacier/50',
              answer === opt.value
                ? 'bg-glacier text-white border-glacier shadow-sm'
                : 'bg-white border-ice text-night hover:bg-ice hover:border-glacier/40',
            ].join(' ')}
          >
            {opt.label}
          </button>
        ))}
      </div>
    )
  }

  if (question.type === 'open') {
    const words = answer.trim().split(/\s+/).filter(Boolean).length
    return (
      <div className="flex flex-col gap-2">
        <textarea
          value={answer}
          onChange={e => onAnswer(e.target.value)}
          placeholder="Escribe tu respuesta en inglés..."
          rows={6}
          className="w-full px-4 py-3 rounded-xl border border-ice bg-white text-night text-sm resize-none focus:outline-none focus:ring-2 focus:ring-glacier/50 placeholder:text-night/30"
        />
        <p className={`text-xs ${words >= question.minWords ? 'text-green-600' : 'text-night/50'}`}>
          {words} de {question.minWords} palabras como mínimo
        </p>
      </div>
    )
  }

  return (
    <input
      type="text"
      value={answer}
      onChange={e => onAnswer(e.target.value)}
      placeholder="Escribe tu respuesta..."
      className="w-full px-4 py-3 rounded-xl border border-ice bg-white text-night text-sm focus:outline-none focus:ring-2 focus:ring-glacier/50 placeholder:text-night/30"
    />
  )
}

// ─── Score bar ────────────────────────────────────────────────────────────────

function ScoreBar({ label, icon, score, minPassing }: { label: string; icon: string; score: number; minPassing: number }) {
  const passed = score >= minPassing
  return (
    <div className="flex items-center gap-3">
      <span className="text-base w-5 shrink-0">{icon}</span>
      <span className="w-28 shrink-0 text-sm text-night font-medium">{label}</span>
      <div className="flex-1 bg-ice rounded-full h-2.5 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${passed ? 'bg-glacier' : 'bg-red-400'}`}
          style={{ width: `${score}%` }}
        />
      </div>
      <span className={`w-10 text-right text-sm font-bold shrink-0 ${passed ? 'text-glacier' : 'text-red-500'}`}>
        {score}%
      </span>
      <span className="shrink-0 text-sm">{passed ? '✓' : '✗'}</span>
    </div>
  )
}

// ─── Main Component ──────────────────────────────────────────────────────────

export default function ExamenPage() {
  const { modulo = 'a1' } = useParams<{ modulo: string }>()
  const navigate = useNavigate()
  const { showToast } = useToast()
  const { user, refreshEnrollment, settings } = useAuth()
  const enrollment = useEnrollment()

  const module = getModule(`mod-${modulo}`)
  const [progress, setProgress] = useState<ModuleProgress | null>(null)
  const [status, setStatus] = useState<ExamStatus>('idle')
  const [sections, setSections] = useState<ExamSectionContent[]>([])
  const [sectionIndex, setSectionIndex] = useState(0)
  const [questionIndex, setQuestionIndex] = useState(0)
  const [reached, setReached] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [graded, setGraded] = useState<GradedExam | null>(null)
  const [attemptId, setAttemptId] = useState<string | null>(null)
  const [attempts, setAttempts] = useState<ExamAttempt[]>([])
  const scores: Record<ExamSection, number> | null = graded?.scores ?? null
  const [deadline, setDeadline] = useState(0)
  const [timeLeft, setTimeLeft] = useState(EXAM_SECONDS)
  const [showExitModal, setShowExitModal] = useState(false)
  const [showLevelUp, setShowLevelUp] = useState(false)

  const level = module?.level ?? 'A1'
  const next = nextLevel(level)

  useEffect(() => {
    let cancelled = false
    getModuleProgress(enrollment, `mod-${modulo}`)
      .then(p => { if (!cancelled) setProgress(p) })
      .catch(err => {
        console.error(err)
        if (!cancelled) showToast('No pudimos cargar tu progreso. Revisa tu conexión.', 'error')
      })
    getExamAttempts(enrollment.id, `mod-${modulo}`)
      .then(a => { if (!cancelled) setAttempts(a) })
      .catch(console.error)
    return () => { cancelled = true }
  }, [modulo]) // eslint-disable-line react-hooks/exhaustive-deps

  // Reloj: se compara con la hora límite porque los navegadores frenan los
  // temporizadores de las pestañas en segundo plano.
  useEffect(() => {
    if (status !== 'taking') return
    const timer = setInterval(() => {
      setTimeLeft(Math.max(0, Math.round((deadline - Date.now()) / 1000)))
    }, 1000)
    return () => clearInterval(timer)
  }, [status, deadline])

  useEffect(() => {
    if (status !== 'taking' || timeLeft > 0) return
    showToast('Se acabó el tiempo. Calificando lo que respondiste…', 'info')
    void submit()
  }, [status, timeLeft]) // eslint-disable-line react-hooks/exhaustive-deps

  async function start() {
    if (!module) return
    setStatus('preparing')
    try {
      setSections(await createExam(module))
      setAnswers({})
      setGraded(null)
      setAttemptId(null)
      setSectionIndex(0)
      setQuestionIndex(0)
      setReached(0)
      setTimeLeft(EXAM_SECONDS)
      setDeadline(Date.now() + EXAM_SECONDS * 1000)
      setStatus('taking')
    } catch (err) {
      console.error(err)
      showToast('No pudimos preparar el examen. Inténtalo de nuevo en un momento.', 'error')
      setStatus('idle')
    }
  }

  async function submit() {
    if (!user) return
    setStatus('grading')
    try {
      // Si ya se calificó y solo falló el guardado, no se vuelve a calificar.
      const result = graded ?? await gradeExam(sections, answers, level, settings.spanishHelpLevel)
      setGraded(result)
      setAttemptId(await saveExamResult(user, enrollment, level, result.scores, result.review))
      const levelUp = summarize(result.scores).passed && next !== null && level === enrollment.currentLevel
      await refreshEnrollment()
      setStatus('results')
      setShowLevelUp(levelUp)
    } catch (err) {
      console.error(err)
      setStatus('grading_failed')
    }
  }

  function goTo(section: number) {
    setSectionIndex(section)
    setQuestionIndex(0)
    setReached(r => Math.max(r, section))
  }

  const requirements = progress ? examRequirements(progress) : []
  const allMet = progress !== null && requirements.every(r => r.met)

  if (!module) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-snow">
        <p className="text-night font-semibold">Este examen no existe.</p>
        <button onClick={() => navigate('/ruta')} className="text-glacier font-semibold text-sm hover:underline">
          Volver a Mi ruta
        </button>
      </div>
    )
  }

  // ── Calificando ─────────────────────────────────────────────────────────────

  if (status === 'grading' || status === 'grading_failed') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-snow px-4 text-center">
        {status === 'grading' ? (
          <>
            <div className="w-10 h-10 rounded-full border-4 border-glacier border-t-transparent animate-spin" />
            <p className="text-night font-semibold">Calificando tu examen…</p>
          </>
        ) : (
          <>
            <p className="text-night font-semibold">No pudimos terminar de calificar tu examen</p>
            <p className="text-night/60 text-sm max-w-sm">
              Tus respuestas siguen aquí. No cierres esta página e inténtalo de nuevo.
            </p>
            <button
              onClick={() => void submit()}
              className="px-6 py-3 rounded-xl bg-glacier text-white font-semibold text-sm hover:bg-glacier/90 transition-colors"
            >
              Reintentar
            </button>
          </>
        )}
      </div>
    )
  }

  // ── Idle screen ─────────────────────────────────────────────────────────────

  if (status === 'idle' || status === 'preparing') {
    return (
      <div className="min-h-screen bg-snow flex flex-col">
        {/* Header */}
        <header className="flex items-center justify-between px-6 py-4 border-b border-ice bg-white">
          <AppBrand size="sm" />
          <button
            onClick={() => navigate('/ruta')}
            className="flex items-center gap-2 text-sm font-semibold text-night/60 hover:text-night transition-colors focus:outline-none focus:ring-2 focus:ring-glacier/50 rounded-lg px-2 py-1"
          >
            <span>✕</span>
            <span>Salir</span>
          </button>
        </header>

        {/* Content */}
        <main className="flex-1 flex items-start justify-center px-4 py-8">
          <div className="w-full max-w-2xl">
            <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-ice">
              {/* Aurora header */}
              <div className="gradient-aurora-intense px-8 py-8 text-white">
                <div className="flex items-center gap-4">
                  <span className="text-5xl">🎓</span>
                  <div>
                    <h1 className="font-heading font-bold text-2xl leading-tight">
                      Examen de nivel {level}
                    </h1>
                    <p className="text-white/80 text-sm mt-1">
                      Inglés · Módulo {level}
                    </p>
                  </div>
                </div>
              </div>

              <div className="px-8 py-6 flex flex-col gap-6">
                {/* Info */}
                <div className="flex gap-6 text-sm">
                  <div className="flex items-center gap-2 text-night/70">
                    <span>⏱</span>
                    <span>Duración: ~90 minutos</span>
                  </div>
                  <div className="flex items-center gap-2 text-night/70">
                    <span>🎯</span>
                    <span>Para aprobar: {EXAM_PASSING_SCORE}% total · {EXAM_MIN_SECTION_SCORE}% mínimo por sección</span>
                  </div>
                </div>

                {/* Sections list */}
                <div>
                  <p className="text-sm font-semibold text-night mb-3">Las 6 secciones:</p>
                  <div className="flex flex-col gap-2">
                    {SECTIONS.map((s, i) => (
                      <div key={s.id} className="flex items-center gap-3 text-sm text-night/70">
                        <span className="w-5 h-5 rounded-full bg-ice flex items-center justify-center text-xs font-bold text-glacier shrink-0">
                          {i + 1}
                        </span>
                        <span>{s.icon}</span>
                        <span className="font-medium text-night">{s.label}</span>
                        <span className="text-night/40">~{s.minutes} min</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Requirements */}
                <div className="bg-ice rounded-2xl p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-base">{allMet ? '✅' : '⚠️'}</span>
                    <span className="text-sm font-semibold text-night">Requisitos:</span>
                  </div>
                  <div className="flex flex-col gap-2">
                    {requirements.map(req => (
                      <div key={req.label} className="flex items-center gap-2 text-sm">
                        <span className={req.met ? 'text-green-500' : 'text-red-500'}>
                          {req.met ? '✓' : '✗'}
                        </span>
                        <span className={req.met ? 'text-night/70' : 'text-red-500 font-medium'}>
                          {req.label}
                        </span>
                      </div>
                    ))}
                  </div>
                  {progress && !allMet && (
                    <p className="mt-3 text-xs text-amber-600 bg-amber-50 rounded-xl px-3 py-2 border border-amber-100">
                      Completa los días que faltan para presentar el examen.
                    </p>
                  )}
                </div>

                {attempts.length > 0 && (
                  <div>
                    <p className="text-sm font-semibold text-night mb-2">Tus intentos anteriores:</p>
                    <div className="flex flex-col gap-2">
                      {attempts.map(a => (
                        <Link
                          key={a.id}
                          to={`/examenes/${a.id}`}
                          className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-snow hover:bg-ice transition-colors text-sm"
                        >
                          <span className="text-night/70">
                            {new Date(a.completedAt).toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' })}
                          </span>
                          <span className={`font-semibold ${a.passed ? 'text-green-600' : 'text-red-500'}`}>
                            {a.total}% · {a.passed ? 'Aprobado' : 'No aprobado'}
                          </span>
                          <span className="text-glacier font-semibold">Revisar →</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {/* CTA */}
                <button
                  onClick={() => void start()}
                  disabled={!allMet || status === 'preparing'}
                  className="w-full disabled:opacity-50 disabled:cursor-not-allowed py-4 rounded-xl bg-glacier text-white font-heading font-bold text-base hover:bg-glacier/90 transition-colors focus:outline-none focus:ring-2 focus:ring-glacier/50 shadow-sm"
                >
                  {status === 'preparing' ? 'Preparando tu examen…' : 'Empezar examen'}
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    )
  }

  // ── Results screen ───────────────────────────────────────────────────────────

  if (status === 'results' && scores) {
    const { total, passed } = summarize(scores)
    const failedSections = SECTIONS.filter(s => scores[s.id] < EXAM_MIN_SECTION_SCORE)

    return (
      <div className="min-h-screen bg-snow flex flex-col">
        {showLevelUp && next && (
          <LevelUpModal completedLevel={level} nextLevel={next} onClose={() => setShowLevelUp(false)} />
        )}
        <header className="flex items-center justify-between px-6 py-4 border-b border-ice bg-white">
          <AppBrand size="sm" />
          <button
            onClick={() => navigate('/ruta')}
            className="flex items-center gap-2 text-sm font-semibold text-night/60 hover:text-night transition-colors focus:outline-none focus:ring-2 focus:ring-glacier/50 rounded-lg px-2 py-1"
          >
            <span>✕</span>
            <span>Salir</span>
          </button>
        </header>

        <main className="flex-1 flex items-start justify-center px-4 py-8">
          <div className="w-full max-w-2xl">
            <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-ice">
              {/* Aurora header */}
              <div className="gradient-aurora-intense px-8 py-8 text-white text-center">
                <div
                  className={`text-6xl font-heading font-black mb-2 ${passed ? 'text-gradient-glacier' : 'text-white'}`}
                  style={
                    passed
                      ? {
                          background: 'linear-gradient(90deg,#A5F3FC,#67E8F9)',
                          WebkitBackgroundClip: 'text',
                          WebkitTextFillColor: 'transparent',
                          backgroundClip: 'text',
                        }
                      : {}
                  }
                >
                  {total}%
                </div>
                <div className="flex items-center justify-center gap-2 text-white/90 text-lg font-semibold">
                  <span>{passed ? '✅' : '✗'}</span>
                  <span>{passed ? 'Aprobado' : 'No aprobado'}</span>
                </div>
              </div>

              <div className="px-8 py-6 flex flex-col gap-6">
                {/* Section scores */}
                <div>
                  <p className="text-sm font-semibold text-night mb-4">Resultados por sección:</p>
                  <div className="flex flex-col gap-3">
                    {SECTIONS.map(s => (
                      <ScoreBar
                        key={s.id}
                        label={s.label}
                        icon={s.icon}
                        score={scores[s.id]}
                        minPassing={EXAM_MIN_SECTION_SCORE}
                      />
                    ))}
                  </div>
                </div>

                {attemptId && (
                  <Link
                    to={`/examenes/${attemptId}`}
                    className="flex items-center justify-center gap-2 py-3 rounded-xl border-2 border-glacier text-glacier font-semibold text-sm hover:bg-glacier/5 transition-colors"
                  >
                    🔍 Ver mis respuestas y en qué me equivoqué
                  </Link>
                )}

                {passed ? (
                  <div className="flex flex-col gap-4">
                    <div className="bg-green-50 border border-green-100 rounded-2xl p-4 text-center">
                      <p className="font-heading font-bold text-green-700 text-lg">
                        {next ? `¡Felicitaciones! Pasaste a ${next} 🎉` : '¡Felicitaciones! Terminaste el programa 🎉'}
                      </p>
                      <p className="text-sm text-green-600 mt-1">
                        Has completado el nivel {level} con éxito.
                      </p>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-3">
                      <button
                        onClick={() => navigate('/certificados')}
                        className="flex-1 py-3 rounded-xl bg-glacier text-white font-semibold text-sm hover:bg-glacier/90 transition-colors focus:outline-none focus:ring-2 focus:ring-glacier/50"
                      >
                        Ver mi certificado →
                      </button>
                      <button
                        onClick={() => navigate('/ruta')}
                        className="flex-1 py-3 rounded-xl border border-ice text-night font-semibold text-sm hover:bg-ice transition-colors focus:outline-none focus:ring-2 focus:ring-glacier/50"
                      >
                        {next ? `Ir a ${next} →` : 'Volver a Mi ruta →'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-4">
                    <div className="bg-red-50 border border-red-100 rounded-2xl p-4 text-center">
                      <p className="font-heading font-bold text-red-600 text-lg">
                        Casi lo logras. ¡Vuelve a intentarlo!
                      </p>
                    </div>

                    {failedSections.length > 0 && (
                      <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4">
                        <p className="text-sm font-semibold text-amber-700 mb-2">
                          Plan de refuerzo:
                        </p>
                        <p className="text-sm text-amber-700">
                          Dedica 2-3 días a repasar{' '}
                          <strong>{failedSections.map(s => s.label).join(' y ')}</strong> antes de
                          tu próximo intento.
                        </p>
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row gap-3">
                      <button
                        onClick={() => setStatus('idle')}
                        className="flex-1 py-3 rounded-xl bg-glacier text-white font-semibold text-sm hover:bg-glacier/90 transition-colors focus:outline-none focus:ring-2 focus:ring-glacier/50"
                      >
                        Repetir examen
                      </button>
                      <button
                        onClick={() => navigate('/ruta')}
                        className="flex-1 py-3 rounded-xl border border-ice text-night font-semibold text-sm hover:bg-ice transition-colors focus:outline-none focus:ring-2 focus:ring-glacier/50"
                      >
                        Volver a Mi ruta →
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    )
  }

  const section = sections[sectionIndex]
  const meta = SECTIONS[sectionIndex]
  const question = section?.questions[questionIndex]
  if (!section || !question) return null

  const isLastQuestion = questionIndex === section.questions.length - 1
  const isLastSection = sectionIndex === sections.length - 1
  const totalQuestions = sections.reduce((sum, s) => sum + s.questions.length, 0)
  const answered = sections.reduce((sum, s) => sum + s.questions.filter(q => answers[q.id]?.trim()).length, 0)
  const progressPercent = Math.round((answered / totalQuestions) * 100)

  // ── Taking screen ────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-snow flex flex-col">
      {/* Focus header */}
      <header className="sticky top-0 z-30 bg-white border-b border-ice shadow-sm">
        <div className="flex items-center justify-between px-4 py-3 gap-4">
          <AppBrand size="sm" />
          <div className="flex-1 text-center">
            <span className="text-sm font-semibold text-night hidden sm:inline">
              Examen {level} — Sección {sectionIndex + 1}/{SECTIONS.length}:{' '}
              {meta.label}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <div
              className={`flex items-center gap-1.5 text-sm font-mono font-bold px-3 py-1.5 rounded-xl ${timeLeft < 300 ? 'bg-red-100 text-red-600' : 'bg-ice text-night'}`}
            >
              <span>⏱</span>
              <span>{formatTime(timeLeft)}</span>
            </div>
            <button
              onClick={() => setShowExitModal(true)}
              className="w-8 h-8 flex items-center justify-center rounded-xl text-night/60 hover:bg-ice hover:text-night transition-colors focus:outline-none focus:ring-2 focus:ring-glacier/50"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Progress bar */}
        <div className="h-1.5 bg-ice">
          <div
            className="h-full gradient-glacier transition-all duration-500"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <div className="px-4 py-1">
          <span className="text-xs text-night/40">{progressPercent}% completado</span>
        </div>
      </header>

      {/* Section tabs */}
      <div className="overflow-x-auto px-4 py-3 border-b border-ice bg-white/70 backdrop-blur-sm">
        <div className="flex gap-2 min-w-max">
          {SECTIONS.map((s, i) => (
            <SectionTab
              key={s.id}
              section={s}
              index={i}
              currentIndex={sectionIndex}
              completed={i <= reached}
              onClick={() => goTo(i)}
            />
          ))}
        </div>
      </div>

      {/* Main content */}
      <main className="flex-1 flex items-start justify-center px-4 py-6">
        <div className="w-full max-w-2xl">
          <div className="bg-white rounded-2xl border border-ice shadow-sm overflow-hidden">
            {/* Section header */}
            <div className="gradient-glacier px-6 py-4 text-white">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{meta.icon}</span>
                <div>
                  <h2 className="font-heading font-bold text-lg">
                    Sección {sectionIndex + 1}: {meta.label}
                  </h2>
                  <p className="text-white/70 text-sm">
                    Pregunta {questionIndex + 1} de {section.questions.length}
                  </p>
                </div>
              </div>
            </div>

            <div className="px-6 py-6 flex flex-col gap-5">
              {/* Question progress dots */}
              <div className="flex gap-1.5">
                {section.questions.map((q, qi) => (
                  <div
                    key={q.id}
                    className={`h-1.5 flex-1 rounded-full transition-all ${
                      qi < questionIndex
                        ? 'bg-glacier'
                        : qi === questionIndex
                          ? 'bg-glacier/50'
                          : 'bg-ice'
                    }`}
                  />
                ))}
              </div>

              {section.id === 'reading' && section.text && (
                <div className="bg-ice rounded-xl p-4 text-sm text-night leading-relaxed border-l-4 border-glacier whitespace-pre-line">
                  {section.text}
                </div>
              )}
              {section.id === 'listening' && section.text && (
                speechSupported
                  ? <AudioPlayer text={section.text} label="Escucha el audio. Puedes repetirlo." />
                  : (
                    <div className="bg-ice rounded-xl p-4 text-sm text-night leading-relaxed">
                      <p className="text-xs text-night/50 mb-2">Tu navegador no puede reproducir audio; lee el texto:</p>
                      {section.text}
                    </div>
                  )
              )}
              {section.intro && (
                <div className="bg-ice rounded-xl p-4 text-sm text-night leading-relaxed border-l-4 border-glacier">
                  {section.intro}
                </div>
              )}

              {/* Question prompt */}
              <div>
                <p className="text-night font-semibold text-base leading-snug">
                  {question.prompt}
                </p>
              </div>

              {/* Answer area */}
              <QuestionRenderer
                question={question}
                answer={answers[question.id] ?? ''}
                onAnswer={val => setAnswers(prev => ({ ...prev, [question.id]: val }))}
              />

              {/* Navigation buttons */}
              <div className="flex justify-between items-center pt-2">
                <button
                  onClick={() => setQuestionIndex(i => i - 1)}
                  disabled={questionIndex === 0}
                  className="px-4 py-2 text-sm font-semibold text-night/60 hover:text-night disabled:opacity-30 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-glacier/50 rounded-xl"
                >
                  ← Anterior
                </button>

                {isLastQuestion ? (
                  <button
                    onClick={() => (isLastSection ? void submit() : goTo(sectionIndex + 1))}
                    className="px-6 py-2.5 rounded-xl bg-glacier text-white font-semibold text-sm hover:bg-glacier/90 transition-colors focus:outline-none focus:ring-2 focus:ring-glacier/50 shadow-sm"
                  >
                    {isLastSection ? 'Finalizar examen →' : 'Completar sección →'}
                  </button>
                ) : (
                  <button
                    onClick={() => setQuestionIndex(i => i + 1)}
                    className="px-6 py-2.5 rounded-xl bg-glacier text-white font-semibold text-sm hover:bg-glacier/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-glacier/50 shadow-sm"
                  >
                    Siguiente pregunta →
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      {showExitModal && (
        <ExitConfirmModal
          message="Si sales ahora, perderás las respuestas de este examen."
          onCancel={() => setShowExitModal(false)}
          onConfirm={() => navigate('/ruta')}
        />
      )}
    </div>
  )
}
