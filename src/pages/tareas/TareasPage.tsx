import { useState, useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  Music,
  Headphones,
  PlayCircle,
  FileText,
  CheckCircle2,
  ExternalLink,
  ClipboardList,
  Search,
  Clock,
  BookOpen,
} from 'lucide-react'
import type { Task, TaskType, CEFRLevel } from '../../types'
import { getTasks, markTaskDone, MIN_ANSWER_WORDS, referenceFor, readingFor } from '../../services/tasks'
import AudioPlayer from '../../components/ui/AudioPlayer'
import { reviewTaskAnswer } from '../../lib/ai/taskReview'
import SkeletonCard from '../../components/ui/SkeletonCard'
import EmptyState from '../../components/ui/EmptyState'
import { useToast } from '../../contexts/ToastContext'
import PageHeader from '../../components/layout/PageHeader'
import { useAuth, useEnrollment } from '../../contexts/AuthContext'

// ─── Helpers ─────────────────────────────────────────────────────────────────

const typeConfig: Record<TaskType, { label: string; Icon: React.ComponentType<{ className?: string }> }> = {
  song:    { label: 'Canción',  Icon: Music },
  podcast: { label: 'Podcast',  Icon: Headphones },
  video:   { label: 'Video',    Icon: PlayCircle },
  article: { label: 'Lectura',  Icon: BookOpen },
}

const levelColors: Record<CEFRLevel, string> = {
  A1: 'bg-cyan-100 text-cyan-700',
  A2: 'bg-sky-100 text-sky-600',
  B1: 'bg-blue-100 text-blue-700',
  B2: 'bg-violet-100 text-violet-700',
  C1: 'bg-pink-100 text-pink-700',
}

function formatDate(iso: string): string {
  const d = new Date(iso)
  return d.toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' })
}

function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return m > 0 ? `${h}h ${m}min` : `${h}h`
}

// ─── Pending task card ────────────────────────────────────────────────────────

function PendingTaskCard({
  task,
  highlighted,
  onDone,
}: {
  task: Task
  highlighted: boolean
  onDone: (task: Task, notes: string) => Promise<string | null>
}) {
  const [rejection, setRejection] = useState<string | null>(null)
  const minWords = MIN_ANSWER_WORDS[task.level]
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (highlighted) ref.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, [highlighted])

  const [notes, setNotes] = useState(task.userNotes ?? '')
  const [submitting, setSubmitting] = useState(false)
  const { Icon } = typeConfig[task.type]
  const reading = readingFor(task.title)

  const words = notes.trim().split(/\s+/).filter(Boolean).length
  const handleMark = async () => {
    setSubmitting(true)
    try {
      setRejection(await onDone(task, notes.trim()))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div ref={ref} className={`bg-white rounded-2xl p-5 space-y-4 ${highlighted ? 'ring-2 ring-glacier' : ''}`}>
      {/* Header */}
      <div className="flex items-start gap-3">
        <div className="flex items-center justify-center w-11 h-11 rounded-xl bg-ice text-glacier shrink-0">
          <Icon className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-ice text-glacier`}>
              {typeConfig[task.type].label}
            </span>
            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${levelColors[task.level]}`}>
              {task.level}
            </span>
          </div>
          <h3 className="font-heading font-bold text-night text-base leading-snug">
            {task.type === 'song' ? '🎵 ' : task.type === 'article' ? '📖 ' : ''}{task.title}
          </h3>
          {(task.artist || task.platform || task.durationMinutes) && (
            <p className="text-night/40 text-sm mt-0.5">
              {[task.artist, task.platform, formatDuration(task.durationMinutes)]
                .filter(Boolean)
                .join(' · ')}
            </p>
          )}
        </div>
      </div>

      {/* Instructions */}
      <div>
        <div className="flex items-center gap-1.5 mb-1.5 text-night/50">
          <ClipboardList className="w-4 h-4" />
          <p className="text-xs font-semibold uppercase tracking-wide">Instrucciones</p>
        </div>
        <p className="text-night/70 text-sm leading-relaxed">{task.instructions}</p>
      </div>

      {/* Words to find */}
      {task.wordsToFind.length > 0 && (
        <div>
          <div className="flex items-center gap-1.5 mb-1.5 text-night/50">
            <Search className="w-4 h-4" />
            <p className="text-xs font-semibold uppercase tracking-wide">Intenta usar palabras de tu clase</p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {task.wordsToFind.map(w => (
              <span key={w} className="px-2.5 py-1 bg-ice text-glacier text-xs font-medium rounded-lg">
                {w}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Review note */}
      <div className="flex items-center gap-2 bg-amber-50 rounded-xl px-3.5 py-2.5">
        <Clock className="w-4 h-4 text-[#F59E0B] shrink-0" />
        <p className="text-amber-700 text-xs">Complétala para abrir tu siguiente día</p>
      </div>

      {/* External link */}
      {task.url && (
        <a
          href={task.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-glacier text-sm font-medium hover:underline focus:outline-none focus:ring-2 focus:ring-glacier/50 rounded"
        >
          {task.type === 'song' ? 'Escuchar en' : task.type === 'article' ? 'Leer en' : 'Abrir en'} {task.platform}
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      )}

      {reading && (
        <div className="border border-ice rounded-xl overflow-hidden">
          <div className="flex items-center justify-between gap-3 flex-wrap bg-ice/60 px-4 py-2.5">
            <p className="text-xs font-semibold text-glacier uppercase tracking-wide">{reading.genre}</p>
            <AudioPlayer text={reading.text} label="Escuchar" compact />
          </div>
          <div className="px-5 py-4 max-h-[28rem] overflow-y-auto">
            <h4 className="font-heading font-bold text-night text-lg mb-3">{reading.title}</h4>
            <p className={`text-night/80 leading-relaxed whitespace-pre-line ${reading.genre === 'Poema' ? 'italic' : ''} ${task.level === 'A1' || task.level === 'A2' ? 'text-base' : 'text-[15px]'}`}>
              {reading.text}
            </p>
          </div>
        </div>
      )}

      <div className="bg-glacier/5 border border-glacier/20 rounded-xl px-4 py-3">
        <p className="text-xs font-semibold text-glacier uppercase tracking-wide mb-1">Responde en inglés</p>
        <p className="text-night font-semibold text-sm leading-relaxed">{task.verificationNote}</p>
      </div>

      {/* Notes textarea */}
      <div>
        <div className="flex items-center gap-1.5 mb-2 text-night/50">
          <FileText className="w-4 h-4" />
          <p className="text-xs font-semibold uppercase tracking-wide">Tu respuesta</p>
        </div>
        <textarea
          value={notes}
          onChange={e => setNotes(e.target.value)}
          placeholder="Write your answer in English..."
          rows={4}
          className="w-full bg-snow border border-ice rounded-xl px-3.5 py-3 text-night text-sm placeholder:text-night/30 resize-none focus:outline-none focus:ring-2 focus:ring-glacier/50 leading-relaxed"
        />
      </div>

      {rejection && (
        <p className="text-sm bg-red-50 text-red-600 rounded-xl px-4 py-3 whitespace-pre-line">{rejection}</p>
      )}

      <p className={`text-xs ${words >= minWords ? 'text-green-600' : 'text-night/50'}`}>
        {words} de {minWords} palabras como mínimo
      </p>

      {/* Mark done */}
      <button
        onClick={handleMark}
        disabled={submitting || words < minWords}
        className="w-full flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-white text-sm font-semibold transition-opacity hover:opacity-90 disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-glacier/50"
        style={{ background: 'linear-gradient(135deg,#1E88FF,#22D3EE)' }}
      >
        <CheckCircle2 className="w-4 h-4" />
        {submitting ? 'Revisando tu respuesta…' : 'Enviar respuesta'}
      </button>
    </div>
  )
}

// ─── Completed task card ──────────────────────────────────────────────────────

function CompletedTaskCard({ task }: { task: Task }) {
  const { Icon } = typeConfig[task.type]
  return (
    <div className="bg-white rounded-2xl p-5 space-y-3 opacity-80">
      {/* Header */}
      <div className="flex items-start gap-3">
        <div className="flex items-center justify-center w-11 h-11 rounded-xl bg-green-50 text-[#22C55E] shrink-0">
          <CheckCircle2 className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-green-50 text-[#22C55E]">
              <Icon className="w-3 h-3" />
              {typeConfig[task.type].label}
            </span>
            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${levelColors[task.level]}`}>
              {task.level}
            </span>
          </div>
          <h3 className="font-heading font-bold text-night text-base leading-snug">{task.title}</h3>
          {task.completedAt && (
            <p className="text-night/40 text-xs mt-0.5">Completada el {formatDate(task.completedAt)}</p>
          )}
        </div>
      </div>

      {/* User notes */}
      {task.userNotes && (
        <div className="bg-snow rounded-xl px-4 py-3">
          <p className="text-xs font-semibold text-night/40 uppercase tracking-wide mb-1.5">Tu respuesta</p>
          <p className="text-night/70 text-sm leading-relaxed">{task.userNotes}</p>
        </div>
      )}

      {/* Verification result */}
      {task.verificationResult && (
        <div className="bg-green-50 rounded-xl px-4 py-3">
          <p className="text-xs font-semibold text-[#22C55E] uppercase tracking-wide mb-1.5">Comentario del profesor</p>
          <p className="text-green-700 text-sm leading-relaxed whitespace-pre-line">{task.verificationResult}</p>
        </div>
      )}
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function TareasPage() {
  const { showToast } = useToast()
  const { id: enrollmentId } = useEnrollment()
  const { settings } = useAuth()
  const [params] = useSearchParams()
  const highlighted = params.get('tarea')
  const fromClass = params.has('tarea') || params.has('clase')
  const [tab, setTab] = useState<'pending' | 'completed'>('pending')

  const [pending, setPending] = useState<Task[]>([])
  const [completed, setCompleted] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      getTasks(enrollmentId, 'pending'),
      getTasks(enrollmentId, 'completed'),
    ])
      .then(([p, c]) => {
        setPending(p)
        setCompleted(c)
      })
      .catch(err => {
        console.error(err)
        showToast('No pudimos cargar tus tareas', 'error')
      })
      .finally(() => setLoading(false))
  }, [enrollmentId]) // eslint-disable-line react-hooks/exhaustive-deps

  /** Devuelve el motivo si la IA pide rehacer la respuesta; null si quedó hecha. */
  const handleMarkDone = async (task: Task, notes: string): Promise<string | null> => {
    const review = await reviewTaskAnswer({
      level: task.level,
      help: settings.spanishHelpLevel,
      kind: task.type === 'song' ? 'song' : 'article',
      title: task.title,
      artist: task.artist,
      question: task.verificationNote,
      reference: referenceFor(task.title),
      answer: notes,
    }).catch(err => {
      console.error(err)
      return null // Sin revisión disponible, la tarea igual cuenta.
    })
    if (review && !review.accepted) return review.feedback
    const feedback = review
      ? [review.feedback, review.correctedText.trim() && review.correctedText.trim() !== notes ? `Versión corregida: ${review.correctedText.trim()}` : '']
          .filter(Boolean).join('\n\n')
      : '¡Buen trabajo! Tu tarea quedó registrada.'
    let done: Task
    try {
      done = await markTaskDone(task, notes, feedback)
    } catch (err) {
      console.error(err)
      showToast('No pudimos guardar la tarea. Inténtalo de nuevo.', 'error')
      return null
    }
    const remaining = pending.filter(t => t.id !== task.id)
    setPending(remaining)
    setCompleted(c => [done, ...c])
    showToast(remaining.length === 0 ? '¡Tareas al día! Ya puedes seguir con tu ruta.' : '¡Tarea completada!', 'success')
    return null
  }

  return (
    <>
    <PageHeader title="Mis tareas" />
    <div className="max-w-6xl mx-auto px-4 md:px-6 py-6 pb-24">

      {!loading && pending.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-6 text-sm text-amber-700">
          {fromClass && <strong className="block mb-1">¡Clase terminada! </strong>}
          {pending.length === 1
            ? 'Termina esta tarea para desbloquear tu siguiente día.'
            : `Tienes ${pending.length} tareas pendientes. Termínalas para desbloquear tu siguiente día.`}
        </div>
      )}

      {/* ── Tabs ── */}
      <div className="flex gap-1 bg-ice rounded-xl p-1 mb-6 w-fit">
        <button
          onClick={() => setTab('pending')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-glacier/50 ${
            tab === 'pending'
              ? 'bg-white text-night shadow-sm'
              : 'text-night/50 hover:text-night'
          }`}
        >
          Pendientes
          {!loading && pending.length > 0 && (
            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-glacier text-white text-xs font-bold">
              {pending.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setTab('completed')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-glacier/50 ${
            tab === 'completed'
              ? 'bg-white text-night shadow-sm'
              : 'text-night/50 hover:text-night'
          }`}
        >
          Completadas
          {!loading && completed.length > 0 && (
            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#22C55E] text-white text-xs font-bold">
              {completed.length}
            </span>
          )}
        </button>
      </div>

      {/* ── Content ── */}
      {loading ? (
        <div className="space-y-4">
          <SkeletonCard lines={4} />
          <SkeletonCard lines={4} />
        </div>
      ) : tab === 'pending' ? (
        pending.length === 0 ? (
          <EmptyState
            icon={Headphones}
            title="No tienes tareas pendientes"
            description="Cada clase que completes te deja una tarea corta para practicar."
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {pending.map(task => (
              <PendingTaskCard key={task.id} task={task} highlighted={task.id === highlighted} onDone={handleMarkDone} />
            ))}
          </div>
        )
      ) : completed.length === 0 ? (
        <EmptyState
          icon={CheckCircle2}
          title="Aún no completaste ninguna tarea"
          description="Las tareas completadas aparecerán aquí."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {completed.map(task => (
            <CompletedTaskCard key={task.id} task={task} />
          ))}
        </div>
      )}
    </div>
    </>
  )
}
