import { Lock, Circle, PlayCircle, CheckCircle2, RefreshCw } from 'lucide-react'
import type { ContentStatus } from '../../types'

interface StatusBadgeProps {
  status: ContentStatus
  size?: 'sm' | 'md'
}

const config: Record<
  ContentStatus,
  { icon: React.ComponentType<{ className?: string }>; label: string; className: string }
> = {
  locked: {
    icon: Lock,
    label: 'Bloqueado',
    className: 'bg-night/10 text-night/50',
  },
  available: {
    icon: Circle,
    label: 'Disponible',
    className: 'bg-ice text-glacier',
  },
  in_progress: {
    icon: PlayCircle,
    label: 'En curso',
    className: 'bg-glacier/10 text-glacier',
  },
  completed: {
    icon: CheckCircle2,
    label: 'Aprobado',
    className: 'bg-success/10 text-success',
  },
  needs_review: {
    icon: RefreshCw,
    label: 'Por repetir',
    className: 'bg-warning/10 text-warning',
  },
}

export default function StatusBadge({ status, size = 'md' }: StatusBadgeProps) {
  const { icon: Icon, label, className } = config[status]

  const sizeClass = size === 'sm'
    ? 'px-2 py-0.5 text-xs gap-1'
    : 'px-2.5 py-1 text-sm gap-1.5'

  const iconClass = size === 'sm' ? 'w-3 h-3' : 'w-3.5 h-3.5'

  return (
    <span className={`inline-flex items-center rounded-full font-medium ${sizeClass} ${className}`}>
      <Icon className={iconClass} />
      {label}
    </span>
  )
}
