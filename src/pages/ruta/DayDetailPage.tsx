import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  Lock,
  Clock,
  BookOpen,
  Target,
  CheckCircle2,
  ChevronRight,
  RefreshCw,
  AlertTriangle,
  History,
} from 'lucide-react'
import type { Day, ContentStatus, ModuleProgress } from '../../types'
import { getDay } from '../../services/curriculum'
import { WORDS_PER_BLOCK } from '../../lib/ai/blockContent'
import { blockedByTasks, getModuleProgress } from '../../services/progress'
import SkeletonCard from '../../components/ui/SkeletonCard'
import EmptyState from '../../components/ui/EmptyState'
import PageHeader from '../../components/layout/PageHeader'
import { useEnrollment } from '../../contexts/AuthContext'

// ─── Helper: estimated minutes ────────────────────────────────────────────────

function getTotalMinutes(day: Day): number {
  return day.blocks.reduce((acc, b) => acc + b.estimatedMinutes, 0)
}

/** Palabras que genera la IA en cada bloque de vocabulario. */
function getWordCount(day: Day): number {
  return day.blocks.filter(b => b.type === 'vocabulary' || b.type === 'phrasal_verbs').length * WORDS_PER_BLOCK
}

// ─── Quiz Result Banner ───────────────────────────────────────────────────────

interface QuizResultProps {
  progress: ModuleProgress | null
  dayId: string
}

function QuizResultBanner({ progress, dayId }: QuizResultProps) {
  const dp = progress?.dayProgress[dayId]
  if (!dp || dp.quizAttempts.length === 0) return null

  const last = dp.quizAttempts[dp.quizAttempts.length - 1]
  const date = new Date(last.completedAt).toLocaleDateString('es-CO', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })

  return (
    <div className={`rounded-2xl p-4 border flex flex-wrap items-center gap-3 ${
      last.passed ? 'bg-success/10 border-success/30' : 'bg-error/10 border-error/30'
    }`}>
      <CheckCircle2 className={`w-5 h-5 flex-shrink-0 ${last.passed ? 'text-success' : 'text-error'}`} />
      <div className="flex-1 min-w-0">
        <span className="text-sm font-semibold text-night">
          Nota: {last.score}% — {last.passed ? 'Aprobado' : 'No aprobado'}
        </span>
      </div>
      <div className="flex gap-4 text-xs text-night/50">
        <span>Intentos: {dp.quizAttempts.length}</span>
        <span>{date}</span>
      </div>
    </div>
  )
}

// ─── CTA Button ───────────────────────────────────────────────────────────────

interface CTAButtonProps {
  tasksPending: boolean
  status: ContentStatus
  modulo: string
  dia: string
}

function CTAButton({ status, modulo, dia, tasksPending }: CTAButtonProps) {
  const navigate = useNavigate()
  const href = `/clase/${modulo}/${dia}`

  if (status === 'locked') {
    return (
      <div className="fixed bottom-0 left-0 right-0 md:static md:mt-6 p-4 md:p-0 bg-snow/90 backdrop-blur-sm md:bg-transparent md:backdrop-blur-none border-t border-night/5 md:border-0">
        <div className="max-w-4xl mx-auto">
          {tasksPending ? (
            <button
              onClick={() => navigate('/tareas')}
              className="w-full py-3.5 rounded-xl bg-amber-500 text-white font-semibold text-sm hover:bg-amber-600 transition-colors flex items-center justify-center gap-2"
            >
              <Lock className="w-4 h-4" />
              Termina tus tareas para abrir este día
            </button>
          ) : (
            <button
              disabled
              className="w-full py-3.5 rounded-xl bg-night/10 text-night/40 font-semibold text-sm cursor-not-allowed flex items-center justify-center gap-2"
            >
              <Lock className="w-4 h-4" />
              Bloqueado — completa el día anterior primero
            </button>
          )}
        </div>
      </div>
    )
  }

  const buttonConfig = {
    completed: {
      label: 'Repasar',
      className:
        'border-2 border-glacier text-glacier hover:bg-glacier/5 focus:ring-glacier/50',
    },
    in_progress: {
      label: 'Continuar clase',
      className: 'gradient-glacier text-white hover:opacity-90 focus:ring-glacier/50',
    },
    available: {
      label: 'Empezar clase',
      className: 'gradient-glacier text-white hover:opacity-90 focus:ring-glacier/50',
    },
    needs_review: {
      label: 'Repetir día',
      className: 'bg-warning text-white hover:bg-warning/90 focus:ring-warning/50',
    },
  }[status] ?? {
    label: 'Empezar clase',
    className: 'gradient-glacier text-white hover:opacity-90 focus:ring-glacier/50',
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 md:static md:mt-6 p-4 md:p-0 bg-snow/90 backdrop-blur-sm md:bg-transparent md:backdrop-blur-none border-t border-night/5 md:border-0">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={() => navigate(href)}
          className={`w-full py-3.5 rounded-xl font-semibold text-sm transition-all focus:outline-none focus:ring-2 flex items-center justify-center gap-2 ${buttonConfig.className}`}
        >
          {buttonConfig.label}
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function DayDetailPage() {
  const { modulo = '', dia = '' } = useParams<{ modulo: string; dia: string }>()
  const navigate = useNavigate()
  const enrollment = useEnrollment()

  const dayId = `day-${modulo}-${dia}`
  const day = getDay(dayId)
  const [progress, setProgress] = useState<ModuleProgress | null>(null)
  const [loading, setLoading] = useState(true)
  const status = progress?.dayProgress[dayId]?.status ?? 'locked'

  useEffect(() => {
    let cancelled = false
    getModuleProgress(enrollment, `mod-${modulo}`)
      .then(p => { if (!cancelled) setProgress(p) })
      .catch(console.error)
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [enrollment, modulo])

  // Loading
  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 md:px-6 py-6 pb-24 space-y-4">
        <div className="h-6 w-24 bg-night/10 rounded-lg animate-pulse mb-4" />
        <SkeletonCard lines={5} />
        <SkeletonCard lines={3} />
      </div>
    )
  }

  // Not found
  if (!day) {
    return (
      <div className="max-w-4xl mx-auto px-4 md:px-6 py-6 pb-24">
        <EmptyState
          icon={BookOpen}
          title="Día no encontrado"
          description="Este día no existe o no está disponible en tu plan de estudio."
          actionLabel="Volver a Mi ruta"
          onAction={() => navigate('/ruta')}
        />
      </div>
    )
  }

  const totalMinutes = getTotalMinutes(day)
  const wordCount = getWordCount(day)
  const moduleLevelUpper = modulo.toUpperCase()

  return (
    <>
    <PageHeader
      title={day.title}
      subtitle={`${moduleLevelUpper} · ${day.isReviewDay ? 'Repaso' : `Día ${day.dayNumber}`}`}
      backTo="/ruta"
      backLabel="Mi ruta"
    />
    <div className="max-w-4xl mx-auto px-4 md:px-6 py-6 pb-32 md:pb-10">

      {/* Objectives */}
      {day.objectives.length > 0 && (
        <div className="bg-white rounded-2xl p-4 md:p-5 shadow-sm border border-night/5 mb-4">
          <div className="flex items-center gap-2 mb-3">
            <Target className="w-4 h-4 text-glacier" />
            <h2 className="font-heading font-bold text-night text-sm">Objetivos</h2>
          </div>
          <ul className="space-y-2">
            {day.objectives.map((obj, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm text-night/80">
                <CheckCircle2 className="w-4 h-4 text-success flex-shrink-0 mt-0.5" />
                <span>{obj}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Content overview */}
      <div className="bg-white rounded-2xl p-4 md:p-5 shadow-sm border border-night/5 mb-4">
        <div className="flex items-center gap-2 mb-3">
          <BookOpen className="w-4 h-4 text-glacier" />
          <h2 className="font-heading font-bold text-night text-sm">Contenido</h2>
        </div>
        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="bg-ice rounded-xl p-3">
            <p className="font-heading font-extrabold text-glacier text-lg">{wordCount}</p>
            <p className="text-xs text-night/50 mt-0.5">Palabras</p>
          </div>
          <div className="bg-ice rounded-xl p-3">
            <p className="font-heading font-extrabold text-glacier text-lg">{day.blocks.length}</p>
            <p className="text-xs text-night/50 mt-0.5">Bloques</p>
          </div>
          <div className="bg-ice rounded-xl p-3">
            <div className="flex items-center justify-center gap-1 mb-0.5">
              <Clock className="w-3.5 h-3.5 text-glacier" />
              <p className="font-heading font-extrabold text-glacier text-lg">
                ~{totalMinutes > 0 ? totalMinutes : 45}
              </p>
            </div>
            <p className="text-xs text-night/50">min</p>
          </div>
        </div>
        {day.grammarFocus && (
          <div className="mt-3 px-3 py-2 bg-glacier/5 rounded-xl border border-glacier/10">
            <p className="text-xs text-night/60">
              <span className="font-semibold text-glacier">Gramática: </span>
              {day.grammarFocus}
            </p>
          </div>
        )}
      </div>

      {status !== 'locked' && status !== 'available' && (
        <Link
          to={`/historial/${dayId}`}
          className="mb-4 flex items-center gap-3 bg-white rounded-2xl p-4 border border-night/5 shadow-sm hover:border-glacier/40 transition-colors"
        >
          <History className="w-5 h-5 text-glacier" />
          <span className="flex-1 text-sm font-semibold text-night">Ver lo que vi en esta clase</span>
          <ChevronRight className="w-4 h-4 text-night/30" />
        </Link>
      )}

      {/* Quiz result */}
      <div className="mb-4">
        <QuizResultBanner progress={progress} dayId={dayId} />
      </div>

      {/* Needs review notice */}
      {status === 'needs_review' && (
        <div className="bg-warning/10 border border-warning/30 rounded-2xl p-4 mb-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-warning flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-night text-sm mb-1">Este día necesita refuerzo</p>
            <p className="text-night/60 text-xs">
              Tu puntuación fue menor al 70%. Te recomendamos repasar el contenido y volver a intentar el quiz para afianzar lo aprendido.
            </p>
          </div>
          <button
            onClick={() => navigate(`/clase/${modulo}/${dia}`)}
            className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 bg-warning text-white text-xs font-semibold rounded-xl hover:bg-warning/90 transition-colors focus:outline-none focus:ring-2 focus:ring-warning/50"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Repetir día
          </button>
        </div>
      )}

      {/* Sticky CTA */}
      <CTAButton status={status} modulo={modulo} dia={dia} tasksPending={blockedByTasks(progress, dayId)} />
    </div>
    </>
  )
}
