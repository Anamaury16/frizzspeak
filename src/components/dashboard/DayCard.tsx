import { Check, Lock, ChevronRight } from 'lucide-react'
import type { ContentStatus } from '../../types'

interface DayCardProps {
  n: number
  label: string
  status: ContentStatus
  onClick: () => void
}

export default function DayCard({ n, label, status, onClick }: DayCardProps) {
  const isDone = status === 'completed'
  const isLocked = status === 'locked'
  const isActive = !isDone && !isLocked

  return (
    <button
      onClick={onClick}
      disabled={isLocked}
      className={`
        w-full text-left flex items-center gap-4 rounded-2xl px-4 py-3.5
        border border-transparent bg-white
        transition-all duration-200 cursor-pointer
        hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] hover:-translate-y-0.5
        ${isActive ? 'card-shake shadow-[0_4px_16px_rgba(0,0,0,0.06)]' : 'shadow-[0_2px_8px_rgba(0,0,0,0.04)]'}
        ${isLocked ? 'opacity-75 cursor-default hover:shadow-none hover:translate-y-0' : ''}
      `}
    >
      {/* Badge día */}
      <div
        className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-extrabold shrink-0"
        style={
          isActive
            ? { background: 'linear-gradient(135deg,#1E88FF,#8B5CF6)', color: 'white' }
            : { background: 'var(--muted-tile)', color: '#9CA3AF' }
        }
      >
        {isLocked ? <Lock className="w-4 h-4" /> : isDone ? <Check className="w-4 h-4 text-success" /> : n}
      </div>

      <div className="flex-1 min-w-0">
        <p className={`text-sm font-semibold truncate ${isLocked ? 'text-night/55' : 'text-night'}`}>
          Día {n}: {label}
        </p>
        {isLocked && (
          <p className="text-xs text-night/45 mt-0.5">
            Completa el día {n - 1} para desbloquear
          </p>
        )}
        {isActive && (
          <p className="text-xs mt-0.5 font-medium" style={{ color: '#1E88FF' }}>
            {status === 'in_progress' ? 'En curso' : 'Disponible'}
          </p>
        )}
      </div>

      {isActive && (
        <ChevronRight className="w-4 h-4 shrink-0" style={{ color: '#8B5CF6' }} />
      )}
    </button>
  )
}
