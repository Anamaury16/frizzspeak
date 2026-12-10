import { Lock, CheckCircle2, ChevronRight, Award } from 'lucide-react'

export type LevelStatus = 'completed' | 'in_progress' | 'locked'

export interface LevelData {
  level: string
  title: string
  description: string
  color: string
  gradient: string
  daysCompleted: number
  totalDays: number
  status: LevelStatus
  examPassed?: boolean
}

interface LevelCardProps {
  data: LevelData
  onClick?: () => void
}

const statusLabel: Record<LevelStatus, string> = {
  completed:   'Completado',
  in_progress: 'En curso',
  locked:      'Bloqueado',
}

export default function LevelCard({ data, onClick }: LevelCardProps) {
  const { level, title, description, color, gradient, daysCompleted, totalDays, status, examPassed } = data
  const isLocked    = status === 'locked'
  const isCompleted = status === 'completed'
  const isActive    = status === 'in_progress'
  const progress    = Math.round((daysCompleted / totalDays) * 100)

  return (
    <div
      onClick={isLocked ? undefined : onClick}
      className={`
        relative rounded-3xl p-6 border border-transparent bg-white
        transition-all duration-200 overflow-hidden
        ${isLocked
          ? 'opacity-60 cursor-default'
          : 'cursor-pointer hover:shadow-[0_12px_32px_rgba(0,0,0,0.10)] hover:-translate-y-1 shadow-[0_2px_12px_rgba(0,0,0,0.05)]'
        }
      `}
    >
      {/* Acento de color lateral */}
      <div
        className="absolute left-0 top-0 bottom-0 w-1 rounded-l-3xl"
        style={{ background: isLocked ? '#D1D5DB' : gradient }}
      />

      <div className="flex items-start gap-4">
        {/* Badge nivel */}
        <div
          className="shrink-0 w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-extrabold font-heading text-white shadow-md"
          style={{ background: isLocked ? '#D1D5DB' : gradient }}
        >
          {isLocked ? <Lock className="w-6 h-6" /> : level}
        </div>

        <div className="flex-1 min-w-0">
          {/* Cabecera */}
          <div className="flex items-center justify-between gap-2 mb-0.5">
            <h3 className={`font-extrabold font-heading text-base ${isLocked ? 'text-night/40' : 'text-night'}`}>
              {title}
            </h3>
            <span
              className="shrink-0 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full"
              style={
                isCompleted
                  ? { background: 'rgba(34,197,94,0.12)', color: '#16a34a' }
                  : isActive
                  ? { background: `${color}18`, color }
                  : { background: '#F3F4F6', color: '#9CA3AF' }
              }
            >
              {isCompleted && <CheckCircle2 className="w-3 h-3 inline mr-1 -mt-0.5" />}
              {statusLabel[status]}
            </span>
          </div>

          <p className={`text-xs mb-3 leading-relaxed ${isLocked ? 'text-night/30' : 'text-night/50'}`}>
            {isLocked ? `Aprueba el examen del nivel anterior para desbloquear ${level}` : description}
          </p>

          {/* Barra de progreso */}
          {!isLocked && (
            <div className="mb-3">
              <div className="flex justify-between text-[10px] font-semibold mb-1"
                style={{ color }}>
                <span>{daysCompleted} / {totalDays} días</span>
                <span>{progress}%</span>
              </div>
              <div className="h-1.5 rounded-full overflow-hidden" style={{ background: `${color}20` }}>
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{ width: `${progress}%`, background: gradient }}
                />
              </div>
            </div>
          )}

          {/* Footer */}
          <div className="flex items-center justify-between">
            {isCompleted && examPassed ? (
              <span className="flex items-center gap-1 text-xs text-amber-500 font-semibold">
                <Award className="w-3.5 h-3.5" /> Certificado disponible
              </span>
            ) : isLocked ? (
              <span className="text-xs text-night/30">🔒 Bloqueado</span>
            ) : (
              <span className="text-xs text-night/40">{totalDays - daysCompleted} días restantes</span>
            )}

            {!isLocked && (
              <ChevronRight className="w-4 h-4" style={{ color }} />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
