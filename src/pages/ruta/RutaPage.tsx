import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Lock,
  CheckCircle2,
  RefreshCw,
  Circle,
  BookOpen,
  Calendar,
  Award,
  ClipboardList,
  XCircle,
  CheckCircle,
} from 'lucide-react'
import type { Module, ModuleProgress, EnrollmentStats, ContentStatus, CEFRLevel } from '../../types'
import { getModules } from '../../services/curriculum'
import { getModuleProgress, getEnrollmentStats } from '../../services/progress'
import SkeletonCard from '../../components/ui/SkeletonCard'
import PageHeader from '../../components/layout/PageHeader'
import { useAuth } from '../../contexts/AuthContext'

// ─── Helpers ──────────────────────────────────────────────────────────────────

const LEVEL_COLORS: Record<CEFRLevel, string> = {
  A1: 'bg-frost/20 text-frost',
  A2: 'bg-sky-400/20 text-sky-500',
  B1: 'bg-glacier/20 text-glacier',
  B2: 'bg-aurora-violet/20 text-aurora-violet',
  C1: 'bg-aurora-magenta/20 text-aurora-magenta',
}

const LEVEL_LABELS: Record<CEFRLevel, string> = {
  A1: 'Principiante',
  A2: 'Básico',
  B1: 'Intermedio',
  B2: 'Intermedio alto',
  C1: 'Avanzado',
}

const LEVEL_DOT_COLORS: Record<CEFRLevel, string> = {
  A1: '#22D3EE',
  A2: '#38BDF8',
  B1: '#1E88FF',
  B2: '#8B5CF6',
  C1: '#EC4899',
}

function getStatusIcon(status: ContentStatus, isReview?: boolean) {
  if (isReview && status !== 'locked') {
    return <ClipboardList className="w-3.5 h-3.5" />
  }
  switch (status) {
    case 'completed':
      return <CheckCircle2 className="w-3.5 h-3.5 text-success" />
    case 'in_progress':
      return (
        <span className="relative flex h-3.5 w-3.5 items-center justify-center">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-glacier opacity-50" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-glacier" />
        </span>
      )
    case 'needs_review':
      return <RefreshCw className="w-3.5 h-3.5 text-warning" />
    case 'available':
      return <Circle className="w-3.5 h-3.5 text-glacier" />
    default:
      return <Lock className="w-3.5 h-3.5 text-night/30" />
  }
}

function getDayCardStyle(status: ContentStatus): string {
  switch (status) {
    case 'completed':
      return 'bg-success/10 border-success/30 text-night hover:bg-success/15 cursor-pointer'
    case 'in_progress':
      return 'bg-glacier/10 border-glacier/40 text-night hover:bg-glacier/15 cursor-pointer ring-2 ring-glacier/30'
    case 'available':
      return 'bg-ice border-glacier/20 text-night hover:bg-glacier/10 cursor-pointer'
    case 'needs_review':
      return 'bg-warning/10 border-warning/30 text-night hover:bg-warning/15 cursor-pointer'
    default:
      return 'bg-night/5 border-night/10 text-night/40 cursor-not-allowed'
  }
}

// ─── Day Card ─────────────────────────────────────────────────────────────────

interface DayCardProps {
  dayNumber: number
  title: string
  isReviewDay: boolean
  status: ContentStatus
  moduleId: string
  onClick: () => void
}

function DayCard({ dayNumber, title, isReviewDay, status, onClick }: DayCardProps) {
  const cardStyle = getDayCardStyle(status)
  const isLocked = status === 'locked'

  return (
    <button
      onClick={isLocked ? undefined : onClick}
      disabled={isLocked}
      className={`w-full text-left p-3 rounded-xl border transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-glacier/50 ${cardStyle}`}
    >
      <div className="flex items-start justify-between gap-1.5 mb-1">
        <span className="text-xs font-semibold text-night/50">
          {isReviewDay ? 'Repaso' : `Día ${dayNumber}`}
        </span>
        {getStatusIcon(status, isReviewDay)}
      </div>
      <p className="text-xs font-medium leading-tight line-clamp-2">{title}</p>
    </button>
  )
}

// ─── Progress Bar ─────────────────────────────────────────────────────────────

function ProgressBar({ pct, color }: { pct: number; color: string }) {
  return (
    <div className="h-1.5 bg-night/10 rounded-full overflow-hidden">
      <div
        className="h-full rounded-full transition-all duration-500"
        style={{ width: `${pct}%`, backgroundColor: color }}
      />
    </div>
  )
}

// ─── Exam Block ───────────────────────────────────────────────────────────────

interface ExamBlockProps {
  level: CEFRLevel
  progress: ModuleProgress | null
}

function ExamBlock({ level, progress }: ExamBlockProps) {
  const navigate = useNavigate()

  if (!progress) return null

  const dayProgressValues = Object.values(progress.dayProgress)
  const completedDays = dayProgressValues.filter(d => d.status === 'completed').length
  const totalDays = 6

  const daysOk = completedDays >= totalDays
  const reviewOk = dayProgressValues.some(d => d.dayId.endsWith('-6') && d.status === 'completed')
  const notesOk = completedDays >= 4 // simplified: assume notes complete if 4+ days done

  const lastExam = progress.examAttempts[progress.examAttempts.length - 1]
  const examPassed = lastExam?.passed ?? false
  const examAvailable = daysOk && reviewOk && notesOk

  const requirements = [
    { label: `${totalDays} días aprobados`, met: daysOk },
    { label: 'Repaso al día', met: reviewOk },
    { label: 'Notas completas', met: notesOk },
  ]

  const levelSlug = level.toLowerCase()

  if (examPassed) {
    return (
      <div className="mt-4 rounded-2xl gradient-aurora-intense p-4 text-white">
        <div className="flex items-center gap-2 mb-2">
          <Award className="w-5 h-5" />
          <span className="font-heading font-bold">Examen de nivel {level} aprobado</span>
        </div>
        <p className="text-white/80 text-sm mb-3">
          Nota: {lastExam.totalScore}% — ¡Felicidades!
        </p>
        <button
          onClick={() => navigate('/certificados')}
          className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white text-sm font-semibold rounded-xl transition-colors focus:outline-none focus:ring-2 focus:ring-white/50"
        >
          Ver certificado
        </button>
      </div>
    )
  }

  if (examAvailable) {
    return (
      <div className="mt-4 rounded-2xl gradient-aurora-intense p-4 text-white">
        <div className="flex items-center gap-2 mb-2">
          <Award className="w-5 h-5" />
          <span className="font-heading font-bold">Examen de nivel {level}</span>
        </div>
        <p className="text-white/80 text-sm mb-3">
          Has completado todos los requisitos. ¡Estás listo!
        </p>
        <button
          onClick={() => navigate(`/examen/${levelSlug}`)}
          className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white text-sm font-semibold rounded-xl transition-colors focus:outline-none focus:ring-2 focus:ring-white/50"
        >
          Empezar examen
        </button>
      </div>
    )
  }

  return (
    <div className="mt-4 rounded-2xl gradient-aurora-intense p-4 text-white">
      <div className="flex items-center gap-2 mb-3">
        <Award className="w-5 h-5" />
        <span className="font-heading font-bold">Examen de nivel {level}</span>
      </div>
      <p className="text-white/80 text-xs mb-3">Completa los requisitos para desbloquear el examen:</p>
      <ul className="space-y-1.5">
        {requirements.map(r => (
          <li key={r.label} className="flex items-center gap-2 text-sm">
            {r.met
              ? <CheckCircle className="w-4 h-4 text-white" />
              : <XCircle className="w-4 h-4 text-white/50" />
            }
            <span className={r.met ? 'text-white' : 'text-white/60'}>{r.label}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

// ─── Module Card ──────────────────────────────────────────────────────────────

interface ModuleCardProps {
  module: Module
  progress: ModuleProgress | null
  dayStatuses: Record<string, ContentStatus>
  isLocked: boolean
  prevLevel?: CEFRLevel
  onDayClick: (dayNumber: number) => void
  showMidQuiz?: boolean
}

function ModuleCard({
  module,
  progress,
  dayStatuses,
  isLocked,
  prevLevel,
  onDayClick,
  showMidQuiz = true,
}: ModuleCardProps) {
  const levelColor = LEVEL_DOT_COLORS[module.level]
  const levelBadge = LEVEL_COLORS[module.level]

  const completedCount = Object.values(dayStatuses).filter(s => s === 'completed').length
  const totalDays = module.totalDays
  const pct = totalDays > 0 ? Math.round((completedCount / totalDays) * 100) : 0

  const firstHalf = module.days.filter(d => d.dayNumber <= 3)
  const secondHalf = module.days.filter(d => d.dayNumber > 3)

  return (
    <div className={`relative bg-white rounded-2xl p-4 md:p-5 shadow-sm border border-night/5 transition-all ${isLocked ? 'opacity-70' : ''}`}>
      {isLocked && (
        <div className="absolute inset-0 rounded-2xl bg-white/60 backdrop-blur-[1px] z-10 flex flex-col items-center justify-center gap-2">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-night/10">
            <Lock className="w-5 h-5 text-night/40" />
          </div>
          <p className="text-sm text-night/50 font-medium text-center px-6">
            Aprueba el examen de {prevLevel} para desbloquear {module.level}
          </p>
        </div>
      )}

      {/* Module header */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex-1 min-w-0">
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold mb-2 ${levelBadge}`}>
            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: levelColor }} />
            {module.level} · {LEVEL_LABELS[module.level]}
          </span>
          <h2 className="font-heading font-bold text-night text-base leading-tight">{module.title}</h2>
          <p className="text-night/50 text-xs mt-0.5 line-clamp-2">{module.outcomeDescription}</p>
        </div>
        {isLocked && <Lock className="w-4 h-4 text-night/30 flex-shrink-0 mt-1" />}
      </div>

      {/* Progress bar */}
      <div className="mb-3">
        <div className="flex justify-between text-xs text-night/50 mb-1">
          <span>{completedCount} de {totalDays} días completados</span>
          <span>{pct}%</span>
        </div>
        <ProgressBar pct={pct} color={levelColor} />
      </div>

      {/* Day grid — first 3 days */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mb-3">
        {firstHalf.map(day => (
          <DayCard
            key={day.id}
            dayNumber={day.dayNumber}
            title={day.title}
            isReviewDay={day.isReviewDay}
            status={isLocked ? 'locked' : (dayStatuses[day.id] ?? 'locked')}
            moduleId={module.id}
            onClick={() => onDayClick(day.dayNumber)}
          />
        ))}
      </div>

      {/* Mid-module quiz separator */}
      {showMidQuiz && !isLocked && (
        <div className="flex items-center gap-2 my-3">
          <div className="flex-1 h-px bg-glacier/20" />
          <span className="px-3 py-1 text-xs font-semibold text-glacier bg-glacier/10 rounded-full border border-glacier/20 whitespace-nowrap">
            Quiz mitad del módulo
          </span>
          <div className="flex-1 h-px bg-glacier/20" />
        </div>
      )}

      {/* Day grid — days 4-6 */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mb-3">
        {secondHalf.map(day => (
          <DayCard
            key={day.id}
            dayNumber={day.dayNumber}
            title={day.title}
            isReviewDay={day.isReviewDay}
            status={isLocked ? 'locked' : (dayStatuses[day.id] ?? 'locked')}
            moduleId={module.id}
            onClick={() => onDayClick(day.dayNumber)}
          />
        ))}
      </div>

      {/* Exam block */}
      <ExamBlock level={module.level} progress={progress} />
    </div>
  )
}

// ─── Calendar tab ─────────────────────────────────────────────────────────────

interface CalendarEntry {
  date: string
  dayLabel: string
  topic: string
  status: 'completed' | 'today' | 'upcoming' | 'overdue'
}

function CalendarTab() {
  // Build a 4-week plan for A1 (6 days, illustrative)
  const entries: CalendarEntry[] = [
    { date: '31 oct', dayLabel: 'Día 1', topic: 'Saludos y presentaciones', status: 'completed' },
    { date: '1 nov', dayLabel: 'Día 2', topic: 'Información personal', status: 'today' },
    { date: '3 nov', dayLabel: 'Día 3', topic: 'Mi familia', status: 'upcoming' },
    { date: '5 nov', dayLabel: 'Día 4', topic: 'La rutina diaria', status: 'upcoming' },
    { date: '7 nov', dayLabel: 'Día 5', topic: 'Descripción personal', status: 'upcoming' },
    { date: '10 nov', dayLabel: 'Día 6', topic: 'Repaso y simulacro A1', status: 'upcoming' },
  ]

  const statusDot: Record<CalendarEntry['status'], string> = {
    completed: 'bg-success',
    today: 'bg-glacier animate-pulse',
    upcoming: 'bg-night/20',
    overdue: 'bg-error',
  }

  const statusLabel: Record<CalendarEntry['status'], string> = {
    completed: 'Completado',
    today: 'Hoy',
    upcoming: 'Próximo',
    overdue: 'Pendiente',
  }

  const weeks: CalendarEntry[][] = [
    entries.slice(0, 2),
    entries.slice(2, 4),
    entries.slice(4, 6),
  ]

  return (
    <div className="space-y-4">
      <p className="text-sm text-night/60">Plan de estudio — A1 Inglés · Modalidad intensiva</p>
      {weeks.map((week, wi) => (
        <div key={wi} className="bg-white rounded-2xl overflow-hidden border border-night/5 shadow-sm">
          <div className="px-4 py-2.5 bg-ice border-b border-night/5">
            <span className="text-xs font-bold text-glacier uppercase tracking-wide">
              Semana {wi + 1}
            </span>
          </div>
          <div className="divide-y divide-night/5">
            {week.map(entry => (
              <div key={entry.date} className="flex items-center gap-3 px-4 py-3">
                <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${statusDot[entry.status]}`} />
                <div className="w-14 flex-shrink-0">
                  <p className="text-xs font-bold text-night/70">{entry.dayLabel}</p>
                  <p className="text-xs text-night/40">{entry.date}</p>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-night font-medium truncate">{entry.topic}</p>
                </div>
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full flex-shrink-0 ${
                  entry.status === 'completed' ? 'bg-success/10 text-success' :
                  entry.status === 'today' ? 'bg-glacier/10 text-glacier' :
                  entry.status === 'overdue' ? 'bg-error/10 text-error' :
                  'bg-night/5 text-night/40'
                }`}>
                  {statusLabel[entry.status]}
                </span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function RutaPage() {
  const navigate = useNavigate()
  const { enrollmentId } = useAuth()
  const [activeTab, setActiveTab] = useState<'ruta' | 'calendario'>('ruta')
  const [modules, setModules] = useState<Module[]>([])
  const [stats, setStats] = useState<EnrollmentStats | null>(null)
  const [progressMap, setProgressMap] = useState<Record<string, ModuleProgress | null>>({})
  const [dayStatusesMap, setDayStatusesMap] = useState<Record<string, Record<string, ContentStatus>>>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const [mods, st] = await Promise.all([
          getModules(enrollmentId ?? 'enr-1'),
          getEnrollmentStats(enrollmentId ?? 'enr-1'),
        ])
        if (cancelled) return

        setModules(mods)
        setStats(st)

        // Load progress for each fetched module
        const progressResults = await Promise.all(
          mods.map(m => getModuleProgress(enrollmentId ?? 'enr-1', m.id)),
        )
        if (cancelled) return

        const progMap: Record<string, ModuleProgress | null> = {}
        const statusesMap: Record<string, Record<string, ContentStatus>> = {}
        mods.forEach((m, i) => {
          progMap[m.id] = progressResults[i]
          // Build day status map from dayProgress
          const dp = progressResults[i]?.dayProgress ?? {}
          const statusRecord: Record<string, ContentStatus> = {}
          m.days.forEach(d => {
            statusRecord[d.id] = dp[d.id]?.status ?? 'locked'
          })
          statusesMap[m.id] = statusRecord
        })
        setProgressMap(progMap)
        setDayStatusesMap(statusesMap)
      } catch (err) {
        console.error(err)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => { cancelled = true }
  }, [])

  // All 5 CEFR levels for display (locked ones shown as locked)
  const ALL_LEVELS: CEFRLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1']
  const unlockedModuleIds = new Set(modules.map(m => m.id))

  return (
    <>
    <PageHeader
      title="Mi ruta"
      subtitle={stats ? `Día ${stats.completedDays + 1} · 🇬🇧 Inglés · Intensiva` : '🇬🇧 Inglés · Intensiva'}
    />
    <div className="max-w-6xl mx-auto px-4 md:px-6 py-6 pb-24">

      {/* Tab bar */}
      <div className="flex gap-1 p-1 bg-ice rounded-xl mb-6 w-fit">
        {(['ruta', 'calendario'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition-all focus:outline-none focus:ring-2 focus:ring-glacier/50 capitalize ${
              activeTab === tab
                ? 'bg-white text-glacier shadow-sm'
                : 'text-night/50 hover:text-night'
            }`}
          >
            {tab === 'ruta' ? <BookOpen className="w-4 h-4" /> : <Calendar className="w-4 h-4" />}
            {tab === 'ruta' ? 'Ruta' : 'Calendario'}
          </button>
        ))}
      </div>

      {/* Loading */}
      {loading && (
        <div className="space-y-4">
          <SkeletonCard lines={4} />
          <SkeletonCard lines={4} />
        </div>
      )}

      {/* Ruta tab */}
      {!loading && activeTab === 'ruta' && (
        <div className="space-y-4">
          {/* Unlocked modules from API */}
          {modules.map((mod, idx) => {
            const prevLevel = idx > 0 ? modules[idx - 1].level : undefined
            return (
              <ModuleCard
                key={mod.id}
                module={mod}
                progress={progressMap[mod.id] ?? null}
                dayStatuses={dayStatusesMap[mod.id] ?? {}}
                isLocked={false}
                prevLevel={prevLevel}
                onDayClick={(dayNum) =>
                  navigate(`/ruta/${mod.level.toLowerCase()}/dia/${dayNum}`)
                }
              />
            )
          })}

          {/* Locked modules (A2-C1 not yet unlocked) */}
          {ALL_LEVELS.filter(lvl => !unlockedModuleIds.has(`mod-${lvl.toLowerCase()}`)).map((lvl) => {
            // Find the previous level label
            const prevLvlIndex = ALL_LEVELS.indexOf(lvl) - 1
            const prevLvl = prevLvlIndex >= 0 ? ALL_LEVELS[prevLvlIndex] : undefined
            // Build a stub module for display
            const stubModule: Module = {
              id: `mod-${lvl.toLowerCase()}`,
              language: 'english',
              level: lvl,
              title: `Módulo ${lvl}`,
              description: '',
              outcomeDescription: `Al terminar ${lvl} puedes comunicarte en situaciones cotidianas.`,
              totalDays: 6,
              days: Array.from({ length: 6 }, (_, i) => ({
                id: `day-${lvl.toLowerCase()}-${i + 1}`,
                moduleId: `mod-${lvl.toLowerCase()}`,
                dayNumber: i + 1,
                title: `Día ${i + 1}`,
                topic: '',
                objectives: [],
                grammarFocus: '',
                isReviewDay: i === 5,
                blocks: [],
              })),
            }
            return (
              <ModuleCard
                key={lvl}
                module={stubModule}
                progress={null}
                dayStatuses={{}}
                isLocked={true}
                prevLevel={prevLvl}
                onDayClick={() => {}}
                showMidQuiz={false}
              />
            )
          })}
        </div>
      )}

      {/* Calendario tab */}
      {!loading && activeTab === 'calendario' && <CalendarTab />}
    </div>
    </>
  )
}
