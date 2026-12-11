import { useNavigate } from 'react-router-dom'
import type { Module, ModuleProgress } from '../../types'
import DayCard from './DayCard'

const levelColors: Record<string, string> = {
  A1: '#22D3EE', A2: '#38BDF8', B1: '#1E88FF', B2: '#8B5CF6', C1: '#EC4899',
}

export default function ModuleSection({ module, progress }: { module: Module; progress: ModuleProgress }) {
  const navigate = useNavigate()
  const statuses = module.days.map(d => progress.dayProgress[d.id].status)
  const completed = statuses.filter(s => s === 'completed').length
  const pct = Math.round((completed / module.totalDays) * 100)

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-bold text-night font-heading">Módulo {module.level}</h3>
        <span
          className="text-xs font-semibold px-2.5 py-1 rounded-full text-white"
          style={{ background: levelColors[module.level] }}
        >
          {completed} / {module.totalDays} días
        </span>
      </div>

      {/* Barra de progreso */}
      <div className="h-2 rounded-full mb-4 overflow-hidden" style={{ background: 'var(--track)' }}>
        <div
          className="h-full rounded-full transition-all"
          style={{ width: `${pct}%`, background: 'linear-gradient(90deg, #22D3EE, #1E88FF)' }}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {module.days.map((day, i) => (
          <DayCard
            key={day.id}
            n={day.dayNumber}
            label={day.title}
            status={statuses[i]}
            onClick={() => navigate(`/ruta/${module.level.toLowerCase()}/dia/${day.dayNumber}`)}
          />
        ))}
      </div>
    </div>
  )
}
