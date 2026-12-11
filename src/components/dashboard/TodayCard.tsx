import { ChevronRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import type { Day, ModuleProgress } from '../../types'

interface TodayCardProps {
  level: string
  /** Siguiente día por hacer, o null si ya se completaron todos. */
  day: Day | null
  progress: ModuleProgress
}

export default function TodayCard({ level, day, progress }: TodayCardProps) {
  const navigate = useNavigate()
  const slug = level.toLowerCase()
  const saved = day ? progress.dayProgress[day.id] : null
  const blocksDone = saved?.completedBlocks.length ?? 0
  const pct = day ? Math.round((blocksDone / day.blocks.length) * 100) : 100
  const tasksFirst = day !== null && saved?.status === 'locked' && progress.pendingTasks > 0

  return (
    <div
      className="rounded-3xl p-8 bg-white border border-transparent
                 shadow-[0_2px_12px_rgba(0,0,0,0.06)]
                 hover:shadow-[0_12px_32px_rgba(0,0,0,0.1)] hover:-translate-y-1
                 transition-all duration-200"
    >
      <div className="flex items-center gap-6">
        {/* Contenido izquierdo */}
        <div className="flex-1">
          <span
            className="inline-block text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full mb-3"
            style={{ background: 'rgba(30,136,255,0.10)', color: '#1E88FF' }}
          >
            {day ? `Día ${day.dayNumber} · Bloque ${Math.min(blocksDone + 1, day.blocks.length)} de ${day.blocks.length}` : `Nivel ${level}`}
          </span>
          <h2 className="text-lg md:text-xl font-extrabold text-night font-heading mb-1">
            {day ? day.title : 'Terminaste todos los días'}
          </h2>
          <p className="text-night/50 text-sm mb-6">
            {tasksFirst
              ? 'Termina tus tareas pendientes para abrir esta clase.'
              : day ? day.objectives[0] : `Presenta el examen de ${level} para pasar al siguiente nivel.`}
          </p>
          <button
            onClick={() => navigate(tasksFirst ? '/tareas' : day ? `/clase/${slug}/${day.dayNumber}` : `/examen/${slug}`)}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-white text-sm font-bold
                       shadow-md hover:shadow-lg hover:opacity-95 active:scale-[0.98] transition-all"
            style={{ background: 'linear-gradient(135deg, #1E88FF, #8B5CF6)' }}
          >
            {tasksFirst ? 'Primero, tus tareas' : !day ? 'Ir al examen' : blocksDone > 0 ? 'Continuar clase' : 'Empezar clase'}
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Progreso — centrado verticalmente */}
        <div className="shrink-0 flex flex-col items-center justify-center gap-1 self-stretch">
          <span
            className="text-5xl font-extrabold font-heading leading-none"
            style={{
              background: 'linear-gradient(135deg, #1E88FF, #8B5CF6)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            {pct}%
          </span>
          <span className="text-xs text-night/40 font-medium uppercase tracking-wider">{day ? `Día ${day.dayNumber}` : level}</span>
        </div>
      </div>
    </div>
  )
}
