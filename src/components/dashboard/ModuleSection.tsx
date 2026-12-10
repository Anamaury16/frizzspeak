import DayCard from './DayCard'

const levelColors: Record<string, string> = {
  A1: '#22D3EE', A2: '#38BDF8', B1: '#1E88FF', B2: '#8B5CF6', C1: '#EC4899',
}

const days = [
  { n: 1, label: 'Saludos y presentaciones', status: 'in_progress' as const },
  { n: 2, label: 'Números y colores',         status: 'locked' as const },
  { n: 3, label: 'Familia y personas',        status: 'locked' as const },
  { n: 4, label: 'Comida y bebida',           status: 'locked' as const },
  { n: 5, label: 'Lugares y direcciones',     status: 'locked' as const },
  { n: 6, label: 'Repaso y simulacro',        status: 'locked' as const },
]

export default function ModuleSection() {
  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-bold text-night font-heading">Módulo A1</h3>
        <span
          className="text-xs font-semibold px-2.5 py-1 rounded-full text-white"
          style={{ background: levelColors.A2 }}
        >
          A2
        </span>
      </div>

      {/* Barra de progreso */}
      <div className="h-2 rounded-full mb-4 overflow-hidden" style={{ background: '#D8DCF0' }}>
        <div
          className="h-full rounded-full w-0 transition-all"
          style={{ background: 'linear-gradient(90deg, #22D3EE, #1E88FF)' }}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {days.map(({ n, label, status }) => (
          <DayCard key={n} n={n} label={label} status={status} />
        ))}
      </div>
    </div>
  )
}
