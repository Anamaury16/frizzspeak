import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, ChevronRight, Clock } from 'lucide-react'
import type { CEFRLevel } from '../../types'
import { EXTRA_LESSONS, getExtraLessonProgress, type ExtraLesson, type ExtraLessonProgress } from '../../services/extraLessons'
import PageHeader from '../../components/layout/PageHeader'
import { useEnrollment } from '../../contexts/AuthContext'

const LEVEL_ORDER: CEFRLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1']

const levelColors: Record<CEFRLevel, string> = {
  A1: 'bg-cyan-100 text-cyan-700',
  A2: 'bg-sky-100 text-sky-600',
  B1: 'bg-blue-100 text-blue-700',
  B2: 'bg-violet-100 text-violet-700',
  C1: 'bg-pink-100 text-pink-700',
}

function LessonCard({ lesson, progress, current }: { lesson: ExtraLesson; progress?: ExtraLessonProgress; current: CEFRLevel }) {
  const ahead = LEVEL_ORDER.indexOf(lesson.level) > LEVEL_ORDER.indexOf(current)
  return (
    <Link
      to={`/lecciones/${lesson.id}`}
      className="flex items-center gap-4 bg-white rounded-2xl p-4 border border-night/5 shadow-sm hover:border-glacier/40 transition-colors focus:outline-none focus:ring-2 focus:ring-glacier/50"
    >
      <span className="text-3xl shrink-0" aria-hidden="true">{lesson.icon}</span>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap mb-0.5">
          <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${levelColors[lesson.level]}`}>{lesson.level}</span>
          {ahead && <span className="text-xs text-night/40">Para más adelante</span>}
          {progress && (
            <span className="flex items-center gap-1 text-xs font-semibold text-green-600">
              <CheckCircle2 className="w-3.5 h-3.5" /> {progress.bestScore}%
            </span>
          )}
        </div>
        <p className="font-heading font-bold text-night leading-snug">{lesson.title}</p>
        <p className="text-xs text-night/50 truncate">{lesson.subtitle}</p>
      </div>
      <span className="hidden sm:flex items-center gap-1 text-xs text-night/40 shrink-0"><Clock className="w-3.5 h-3.5" />{lesson.minutes} min</span>
      <ChevronRight className="w-4 h-4 text-night/30 shrink-0" />
    </Link>
  )
}

export default function LeccionesPage() {
  const { id: enrollmentId, currentLevel } = useEnrollment()
  const [progress, setProgress] = useState<Map<string, ExtraLessonProgress>>(new Map())

  useEffect(() => {
    getExtraLessonProgress(enrollmentId).then(setProgress).catch(console.error)
  }, [enrollmentId])

  const grammar = EXTRA_LESSONS.filter(l => l.category === 'grammar')
  const practical = EXTRA_LESSONS.filter(l => l.category === 'practical')
  const done = EXTRA_LESSONS.filter(l => progress.has(l.id)).length

  return (
    <>
      <PageHeader title="Lecciones extra" />
      <div className="max-w-3xl mx-auto px-4 md:px-6 py-6 pb-24">
        <p className="text-sm text-night/60 mb-1">
          Lecciones cortas y muy explicadas para reforzar la gramática y temas del día a día. Puedes hacerlas cuando quieras y repetirlas las veces que necesites.
        </p>
        <p className="text-xs text-night/40 mb-6">{done} de {EXTRA_LESSONS.length} completadas · +30 XP la primera vez</p>

        <h2 className="font-heading font-bold text-night mb-1">📘 Gramática</h2>
        <p className="text-xs text-night/50 mb-3">Los temas que más confunden, explicados paso a paso.</p>
        <div className="space-y-2.5 mb-8">
          {grammar.map(l => <LessonCard key={l.id} lesson={l} progress={progress.get(l.id)} current={currentLevel} />)}
        </div>

        <h2 className="font-heading font-bold text-night mb-1">🧭 Temas prácticos</h2>
        <p className="text-xs text-night/50 mb-3">Inglés para situaciones reales.</p>
        <div className="space-y-2.5">
          {practical.map(l => <LessonCard key={l.id} lesson={l} progress={progress.get(l.id)} current={currentLevel} />)}
        </div>
      </div>
    </>
  )
}
