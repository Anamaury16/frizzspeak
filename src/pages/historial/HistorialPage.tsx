import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { History, ChevronRight, CheckCircle2, PlayCircle, AlertTriangle } from 'lucide-react'
import { getDay } from '../../services/curriculum'
import { getHistory, type HistoryEntry } from '../../services/lessons'
import PageHeader from '../../components/layout/PageHeader'
import SkeletonCard from '../../components/ui/SkeletonCard'
import EmptyState from '../../components/ui/EmptyState'
import { useEnrollment } from '../../contexts/AuthContext'
import { useToast } from '../../contexts/ToastContext'

function formatDate(iso?: string): string {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' })
}

function HistoryRow({ entry }: { entry: HistoryEntry }) {
  const day = getDay(entry.dayId)
  if (!day) return null
  const level = day.moduleId.replace('mod-', '').toUpperCase()
  const inProgress = entry.status === 'in_progress'
  const StatusIcon = inProgress ? PlayCircle : entry.status === 'needs_review' ? AlertTriangle : CheckCircle2

  return (
    <Link
      to={`/historial/${entry.dayId}`}
      className={`flex items-center gap-4 rounded-2xl px-4 py-3.5 border transition-colors focus:outline-none focus:ring-2 focus:ring-glacier/50 ${
        inProgress
          ? 'bg-white border-glacier/30 hover:border-glacier'
          : 'bg-night/[0.04] border-transparent hover:bg-white hover:border-night/10'
      }`}
    >
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${inProgress ? 'bg-ice text-glacier' : 'bg-night/[0.06] text-night/45'}`}>
        <StatusIcon className="w-5 h-5" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-night/45 font-medium">
          {level} · {day.isReviewDay ? 'Repaso' : `Día ${day.dayNumber}`}
          {inProgress ? ' · En curso' : entry.completedAt ? ` · ${formatDate(entry.completedAt)}` : ''}
        </p>
        <p className={`font-heading font-bold truncate ${inProgress ? 'text-night' : 'text-night/70'}`}>{day.title}</p>
        <p className="text-xs text-night/40 truncate">{day.grammarFocus}</p>
      </div>
      <div className="text-right shrink-0 hidden sm:block">
        {entry.bestScore !== undefined && <p className="text-sm font-semibold text-night/60">{entry.bestScore}%</p>}
        <p className="text-[11px] text-night/35">{entry.saved ? 'Clase completa' : 'Resumen'}</p>
      </div>
      <ChevronRight className="w-4 h-4 text-night/30 shrink-0" />
    </Link>
  )
}

export default function HistorialPage() {
  const { id: enrollmentId } = useEnrollment()
  const { showToast } = useToast()
  const [entries, setEntries] = useState<HistoryEntry[] | null>(null)

  useEffect(() => {
    getHistory(enrollmentId)
      .then(setEntries)
      .catch(err => {
        console.error(err)
        showToast('No pudimos cargar tu historial', 'error')
        setEntries([])
      })
  }, [enrollmentId]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <PageHeader title="Historial de clases" />
      <div className="max-w-3xl mx-auto px-4 md:px-6 py-6 pb-24">
        <p className="text-sm text-night/55 mb-5">
          Todas las clases que has tomado. Toca una para volver a ver el diálogo, el vocabulario, la gramática y lo que escribiste.
        </p>
        {entries === null ? (
          <div className="space-y-3">
            <SkeletonCard lines={2} />
            <SkeletonCard lines={2} />
            <SkeletonCard lines={2} />
          </div>
        ) : entries.length === 0 ? (
          <EmptyState
            icon={History}
            title="Aún no has tomado ninguna clase"
            description="Cuando empieces tu primera clase aparecerá aquí."
          />
        ) : (
          <div className="space-y-2.5">
            {entries.map(e => (
              <HistoryRow key={e.dayId} entry={e} />
            ))}
          </div>
        )}
      </div>
    </>
  )
}
