import { useState, useEffect, useRef, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import AppBrand from '../../components/ui/AppBrand'
import { ExitConfirmModal } from '../../components/layout/FocusLayout'
import { useToast } from '../../contexts/ToastContext'
import type { ExamSection } from '../../types'

// ─── Types ────────────────────────────────────────────────────────────────────

type ExamStatus = 'idle' | 'taking' | 'results'

interface ExamQuestion {
  id: string
  type: 'multiple_choice' | 'true_false' | 'fill_blank' | 'writing' | 'simulation'
  prompt: string
  options?: string[]
  correctAnswer: string
  context?: string
}

interface SectionDef {
  id: ExamSection
  label: string
  icon: string
  minutes: number
  questions: ExamQuestion[]
}

interface SectionState {
  id: ExamSection
  currentQuestion: number
  answers: Record<string, string>
  completed: boolean
}

// ─── Mock Questions ──────────────────────────────────────────────────────────

const readingText =
  'My name is James. I am 28 years old. I am from London, England. I am a teacher. I love my job!'

const listeningTranscript =
  'Hello! I am Ana. I am 22 years old. I come from Brazil. My hobby is dancing. I study English every day.'

const SECTIONS: SectionDef[] = [
  {
    id: 'reading',
    label: 'Lectura',
    icon: '📖',
    minutes: 15,
    questions: [
      {
        id: 'r1',
        type: 'multiple_choice',
        context: readingText,
        prompt: '¿Cuántos años tiene James?',
        options: ['26', '27', '28', '30'],
        correctAnswer: '28',
      },
      {
        id: 'r2',
        type: 'true_false',
        prompt: 'James es de Escocia. (James is from Scotland.)',
        options: ['Verdadero', 'Falso'],
        correctAnswer: 'Falso',
      },
      {
        id: 'r3',
        type: 'fill_blank',
        prompt: 'James trabaja como ___ . (James works as a ___)',
        correctAnswer: 'teacher',
      },
      {
        id: 'r4',
        type: 'multiple_choice',
        prompt: '¿Qué ama James? (What does James love?)',
        options: ['his city', 'his job', 'his age', 'his name'],
        correctAnswer: 'his job',
      },
      {
        id: 'r5',
        type: 'true_false',
        prompt: 'James es de Inglaterra. (James is from England.)',
        options: ['Verdadero', 'Falso'],
        correctAnswer: 'Verdadero',
      },
    ],
  },
  {
    id: 'listening',
    label: 'Escucha',
    icon: '🎧',
    minutes: 15,
    questions: [
      {
        id: 'l1',
        type: 'multiple_choice',
        context: listeningTranscript,
        prompt: '¿Cómo se llama la persona del audio?',
        options: ['Maria', 'Ana', 'Laura', 'Sofia'],
        correctAnswer: 'Ana',
      },
      {
        id: 'l2',
        type: 'true_false',
        prompt: 'Ana tiene 25 años.',
        options: ['Verdadero', 'Falso'],
        correctAnswer: 'Falso',
      },
      {
        id: 'l3',
        type: 'fill_blank',
        prompt: 'Ana viene de ___ . (Ana comes from ___)',
        correctAnswer: 'Brazil',
      },
      {
        id: 'l4',
        type: 'multiple_choice',
        prompt: '¿Cuál es el hobby de Ana?',
        options: ['singing', 'dancing', 'reading', 'cooking'],
        correctAnswer: 'dancing',
      },
      {
        id: 'l5',
        type: 'true_false',
        prompt: 'Ana estudia inglés todos los días.',
        options: ['Verdadero', 'Falso'],
        correctAnswer: 'Verdadero',
      },
    ],
  },
  {
    id: 'grammar',
    label: 'Gramática',
    icon: '📝',
    minutes: 20,
    questions: [
      {
        id: 'g1',
        type: 'multiple_choice',
        prompt: 'Completa: "She ___ a doctor."',
        options: ['am', 'is', 'are', 'be'],
        correctAnswer: 'is',
      },
      {
        id: 'g2',
        type: 'fill_blank',
        prompt: 'Escribe el artículo correcto: "___ apple a day keeps the doctor away."',
        correctAnswer: 'An',
      },
      {
        id: 'g3',
        type: 'true_false',
        prompt: '"They is students" es una oración correcta.',
        options: ['Verdadero', 'Falso'],
        correctAnswer: 'Falso',
      },
      {
        id: 'g4',
        type: 'multiple_choice',
        prompt: '¿Cuál es el pronombre posesivo correcto? "This is ___ book." (the book belongs to her)',
        options: ['her', 'hers', 'she', 'his'],
        correctAnswer: 'her',
      },
      {
        id: 'g5',
        type: 'multiple_choice',
        prompt: 'Completa: "We ___ from Colombia."',
        options: ['am', 'is', 'are', 'be'],
        correctAnswer: 'are',
      },
    ],
  },
  {
    id: 'vocabulary',
    label: 'Vocabulario',
    icon: '📖',
    minutes: 15,
    questions: [
      {
        id: 'v1',
        type: 'multiple_choice',
        prompt: '¿Cómo se dice "familia" en inglés?',
        options: ['friend', 'family', 'father', 'female'],
        correctAnswer: 'family',
      },
      {
        id: 'v2',
        type: 'multiple_choice',
        prompt: '¿Qué significa "teacher"?',
        options: ['alumno', 'director', 'profesor', 'compañero'],
        correctAnswer: 'profesor',
      },
      {
        id: 'v3',
        type: 'fill_blank',
        prompt: 'Escribe en inglés: "libro" = ___',
        correctAnswer: 'book',
      },
      {
        id: 'v4',
        type: 'multiple_choice',
        prompt: '¿Cuál de estas palabras significa "casa"?',
        options: ['hotel', 'house', 'hospital', 'holiday'],
        correctAnswer: 'house',
      },
      {
        id: 'v5',
        type: 'true_false',
        prompt: '"Hello" y "Hi" son saludos informales en inglés.',
        options: ['Verdadero', 'Falso'],
        correctAnswer: 'Verdadero',
      },
    ],
  },
  {
    id: 'writing',
    label: 'Escritura',
    icon: '✍️',
    minutes: 15,
    questions: [
      {
        id: 'w1',
        type: 'writing',
        prompt:
          'Escribe 5 oraciones presentándote: nombre, edad, país, trabajo o estudio y un hobby. (Write 5 sentences introducing yourself: name, age, country, job/study and a hobby.)',
        correctAnswer: '',
      },
      {
        id: 'w2',
        type: 'multiple_choice',
        prompt: 'Selecciona la oración correctamente escrita:',
        options: [
          'i am from colombia.',
          'I am from Colombia.',
          'I Am From Colombia.',
          'i Am from colombia.',
        ],
        correctAnswer: 'I am from Colombia.',
      },
      {
        id: 'w3',
        type: 'fill_blank',
        prompt: 'Completa correctamente: "My name ___ Carlos."',
        correctAnswer: 'is',
      },
      {
        id: 'w4',
        type: 'true_false',
        prompt: 'En inglés, las oraciones empiezan siempre con mayúscula.',
        options: ['Verdadero', 'Falso'],
        correctAnswer: 'Verdadero',
      },
      {
        id: 'w5',
        type: 'multiple_choice',
        prompt: 'Ordena: "student / am / I / a" → ¿cuál es la forma correcta?',
        options: ['Am I a student.', 'I am a student.', 'A student I am.', 'I a am student.'],
        correctAnswer: 'I am a student.',
      },
    ],
  },
  {
    id: 'simulation',
    label: 'Simulación',
    icon: '💬',
    minutes: 10,
    questions: [
      {
        id: 's1',
        type: 'simulation',
        context: 'Interviewer: "Hello! What is your name?"',
        prompt: 'Responde en inglés al entrevistador. Escribe tu respuesta:',
        correctAnswer: '',
      },
      {
        id: 's2',
        type: 'simulation',
        context: 'Interviewer: "Nice to meet you! Where are you from?"',
        prompt: 'Responde en inglés:',
        correctAnswer: '',
      },
      {
        id: 's3',
        type: 'simulation',
        context: 'Interviewer: "What do you do? Are you a student or do you work?"',
        prompt: 'Responde en inglés:',
        correctAnswer: '',
      },
      {
        id: 's4',
        type: 'multiple_choice',
        prompt: 'El entrevistador pregunta "How old are you?" ¿Cuál es la respuesta más correcta?',
        options: [
          'I have 25 years.',
          'I am 25 years old.',
          'My age is 25 years.',
          'Years I have 25.',
        ],
        correctAnswer: 'I am 25 years old.',
      },
      {
        id: 's5',
        type: 'true_false',
        prompt:
          'En una presentación formal, "Nice to meet you" es una frase apropiada para saludar.',
        options: ['Verdadero', 'Falso'],
        correctAnswer: 'Verdadero',
      },
    ],
  },
]

// ─── Fixed demo scores ────────────────────────────────────────────────────────

const DEMO_SCORES: Record<ExamSection, number> = {
  reading: 85,
  listening: 78,
  grammar: 88,
  vocabulary: 92,
  writing: 80,
  simulation: 82,
}

const TOTAL_DEMO_SCORE = Math.round(
  Object.values(DEMO_SCORES).reduce((a, b) => a + b, 0) / Object.values(DEMO_SCORES).length,
)

// ─── Requirements ─────────────────────────────────────────────────────────────

interface Requirement {
  label: string
  met: boolean
}

const DEMO_REQUIREMENTS: Requirement[] = [
  { label: '6 días aprobados', met: false },
  { label: 'Repaso al día', met: true },
  { label: 'Notas completas', met: false },
]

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
  section: SectionDef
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
    const opts = question.options ?? []
    return (
      <div className="flex flex-col gap-3">
        {opts.map(opt => (
          <button
            key={opt}
            onClick={() => onAnswer(opt)}
            className={[
              'w-full text-left px-4 py-3 rounded-xl border text-sm font-medium transition-all focus:outline-none focus:ring-2 focus:ring-glacier/50',
              answer === opt
                ? 'bg-glacier text-white border-glacier shadow-sm'
                : 'bg-white border-ice text-night hover:bg-ice hover:border-glacier/40',
            ].join(' ')}
          >
            {opt}
          </button>
        ))}
      </div>
    )
  }

  if (question.type === 'fill_blank' || question.type === 'writing' || question.type === 'simulation') {
    const isLong = question.type === 'writing' || question.type === 'simulation'
    return isLong ? (
      <textarea
        value={answer}
        onChange={e => onAnswer(e.target.value)}
        placeholder={
          question.type === 'writing'
            ? 'Escribe tus oraciones aquí...'
            : 'Escribe tu respuesta aquí...'
        }
        rows={6}
        className="w-full px-4 py-3 rounded-xl border border-ice bg-white text-night text-sm resize-none focus:outline-none focus:ring-2 focus:ring-glacier/50 placeholder:text-night/30"
      />
    ) : (
      <input
        type="text"
        value={answer}
        onChange={e => onAnswer(e.target.value)}
        placeholder="Escribe tu respuesta..."
        className="w-full px-4 py-3 rounded-xl border border-ice bg-white text-night text-sm focus:outline-none focus:ring-2 focus:ring-glacier/50 placeholder:text-night/30"
      />
    )
  }

  return null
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
  const { modulo } = useParams<{ modulo: string }>()
  const navigate = useNavigate()
  const { showToast } = useToast()

  const [status, setStatus] = useState<ExamStatus>('idle')
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0)
  const [sectionStates, setSectionStates] = useState<SectionState[]>(
    SECTIONS.map(s => ({
      id: s.id,
      currentQuestion: 0,
      answers: {},
      completed: false,
    })),
  )
  const [timeLeft, setTimeLeft] = useState(5400) // 90 min
  const [showExitModal, setShowExitModal] = useState(false)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const level = (modulo ?? 'a1').toUpperCase()

  // Timer
  useEffect(() => {
    if (status !== 'taking') return
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current!)
          handleAutoSubmit()
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(timerRef.current!)
  }, [status])

  const handleAutoSubmit = useCallback(() => {
    showToast('Tiempo agotado. Se envió el examen.', 'info')
    setStatus('results')
  }, [showToast])

  const currentSection = SECTIONS[currentSectionIndex]
  const currentState = sectionStates[currentSectionIndex]
  const currentQuestion = currentSection.questions[currentState.currentQuestion]
  const currentAnswer = currentState.answers[currentQuestion?.id ?? ''] ?? ''

  function setAnswer(questionId: string, value: string) {
    setSectionStates(prev =>
      prev.map((st, i) =>
        i === currentSectionIndex
          ? { ...st, answers: { ...st.answers, [questionId]: value } }
          : st,
      ),
    )
  }

  function goNextQuestion() {
    const section = SECTIONS[currentSectionIndex]
    const state = sectionStates[currentSectionIndex]
    if (state.currentQuestion < section.questions.length - 1) {
      setSectionStates(prev =>
        prev.map((st, i) =>
          i === currentSectionIndex ? { ...st, currentQuestion: st.currentQuestion + 1 } : st,
        ),
      )
    }
  }

  function completeSection() {
    setSectionStates(prev =>
      prev.map((st, i) => (i === currentSectionIndex ? { ...st, completed: true } : st)),
    )
    if (currentSectionIndex < SECTIONS.length - 1) {
      setCurrentSectionIndex(prev => prev + 1)
    } else {
      clearInterval(timerRef.current!)
      setStatus('results')
    }
  }

  const isLastQuestion = currentState.currentQuestion === currentSection.questions.length - 1
  const progressPercent = Math.round(
    ((currentSectionIndex + (currentState.completed ? 1 : 0)) / SECTIONS.length) * 100,
  )

  const totalMet = DEMO_REQUIREMENTS.filter(r => r.met).length
  const allMet = totalMet === DEMO_REQUIREMENTS.length

  // ── Idle screen ─────────────────────────────────────────────────────────────

  if (status === 'idle') {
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
                      Inglés · Módulo {level} · Principiante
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
                    <span>Para aprobar: 80% total · 70% mínimo por sección</span>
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
                    {DEMO_REQUIREMENTS.map(req => (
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
                  {!allMet && (
                    <p className="mt-3 text-xs text-amber-600 bg-amber-50 rounded-xl px-3 py-2 border border-amber-100">
                      ⚠️ Completa los requisitos para mejores resultados
                    </p>
                  )}
                </div>

                {/* CTA */}
                <button
                  onClick={() => setStatus('taking')}
                  className="w-full py-4 rounded-xl bg-glacier text-white font-heading font-bold text-base hover:bg-glacier/90 transition-colors focus:outline-none focus:ring-2 focus:ring-glacier/50 shadow-sm"
                >
                  Empezar examen
                </button>
              </div>
            </div>
          </div>
        </main>

        {showExitModal && (
          <ExitConfirmModal
            onCancel={() => setShowExitModal(false)}
            onConfirm={() => navigate('/ruta')}
          />
        )}
      </div>
    )
  }

  // ── Results screen ───────────────────────────────────────────────────────────

  if (status === 'results') {
    const passed = TOTAL_DEMO_SCORE >= 80
    const failedSections = SECTIONS.filter(s => DEMO_SCORES[s.id] < 70)

    return (
      <div className="min-h-screen bg-snow flex flex-col">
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
                  {TOTAL_DEMO_SCORE}%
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
                        score={DEMO_SCORES[s.id]}
                        minPassing={70}
                      />
                    ))}
                  </div>
                </div>

                {passed ? (
                  <div className="flex flex-col gap-4">
                    <div className="bg-green-50 border border-green-100 rounded-2xl p-4 text-center">
                      <p className="font-heading font-bold text-green-700 text-lg">
                        ¡Felicitaciones! Pasaste a A2 🎉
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
                        Ir a A2 →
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
                        onClick={() => navigate(`/examen/${modulo}`)}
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

  // ── Taking screen ────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-snow flex flex-col">
      {/* Focus header */}
      <header className="sticky top-0 z-30 bg-white border-b border-ice shadow-sm">
        <div className="flex items-center justify-between px-4 py-3 gap-4">
          <AppBrand size="sm" />
          <div className="flex-1 text-center">
            <span className="text-sm font-semibold text-night hidden sm:inline">
              Examen {level} — Sección {currentSectionIndex + 1}/{SECTIONS.length}:{' '}
              {currentSection.label}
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
              currentIndex={currentSectionIndex}
              completed={sectionStates[i].completed}
              onClick={() => setCurrentSectionIndex(i)}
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
                <span className="text-2xl">{currentSection.icon}</span>
                <div>
                  <h2 className="font-heading font-bold text-lg">
                    Sección {currentSectionIndex + 1}: {currentSection.label}
                  </h2>
                  <p className="text-white/70 text-sm">
                    Pregunta {currentState.currentQuestion + 1} de{' '}
                    {currentSection.questions.length}
                  </p>
                </div>
              </div>
            </div>

            <div className="px-6 py-6 flex flex-col gap-5">
              {/* Question progress dots */}
              <div className="flex gap-1.5">
                {currentSection.questions.map((q, qi) => (
                  <div
                    key={q.id}
                    className={`h-1.5 flex-1 rounded-full transition-all ${
                      qi < currentState.currentQuestion
                        ? 'bg-glacier'
                        : qi === currentState.currentQuestion
                          ? 'bg-glacier/50'
                          : 'bg-ice'
                    }`}
                  />
                ))}
              </div>

              {/* Context (reading passage / listening transcript) */}
              {currentQuestion.context && (
                <div className="bg-ice rounded-xl p-4 text-sm text-night leading-relaxed border-l-4 border-glacier">
                  {currentSection.id === 'listening' && (
                    <div className="flex items-center gap-2 mb-2 text-glacier font-semibold text-xs uppercase tracking-wide">
                      <span>🎧</span>
                      <span>Transcripción del audio</span>
                    </div>
                  )}
                  {currentSection.id === 'reading' && (
                    <div className="flex items-center gap-2 mb-2 text-glacier font-semibold text-xs uppercase tracking-wide">
                      <span>📖</span>
                      <span>Lee el texto</span>
                    </div>
                  )}
                  <p className="italic">{currentQuestion.context}</p>
                </div>
              )}

              {/* Question prompt */}
              <div>
                <p className="text-night font-semibold text-base leading-snug">
                  {currentQuestion.prompt}
                </p>
              </div>

              {/* Answer area */}
              <QuestionRenderer
                question={currentQuestion}
                answer={currentAnswer}
                onAnswer={val => setAnswer(currentQuestion.id, val)}
              />

              {/* Navigation buttons */}
              <div className="flex justify-between items-center pt-2">
                <button
                  onClick={() => {
                    if (currentState.currentQuestion > 0) {
                      setSectionStates(prev =>
                        prev.map((st, i) =>
                          i === currentSectionIndex
                            ? { ...st, currentQuestion: st.currentQuestion - 1 }
                            : st,
                        ),
                      )
                    }
                  }}
                  disabled={currentState.currentQuestion === 0}
                  className="px-4 py-2 text-sm font-semibold text-night/60 hover:text-night disabled:opacity-30 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-glacier/50 rounded-xl"
                >
                  ← Anterior
                </button>

                {isLastQuestion ? (
                  <button
                    onClick={completeSection}
                    className="px-6 py-2.5 rounded-xl bg-glacier text-white font-semibold text-sm hover:bg-glacier/90 transition-colors focus:outline-none focus:ring-2 focus:ring-glacier/50 shadow-sm"
                  >
                    {currentSectionIndex < SECTIONS.length - 1
                      ? 'Completar sección →'
                      : 'Finalizar examen →'}
                  </button>
                ) : (
                  <button
                    onClick={goNextQuestion}
                    disabled={!currentAnswer && currentQuestion.type !== 'writing' && currentQuestion.type !== 'simulation'}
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
          onCancel={() => setShowExitModal(false)}
          onConfirm={() => navigate('/ruta')}
        />
      )}
    </div>
  )
}
