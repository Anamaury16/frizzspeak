import type { LucideIcon } from 'lucide-react'

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  description: string
  actionLabel?: string
  onAction?: () => void
}

export default function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center px-6 py-16 gap-4">
      <div className="flex items-center justify-center w-20 h-20 rounded-2xl bg-ice">
        <Icon className="w-10 h-10 text-glacier/40" />
      </div>

      <div className="flex flex-col gap-1.5">
        <h3 className="text-night font-semibold text-lg">{title}</h3>
        <p className="text-night/50 text-sm max-w-xs">{description}</p>
      </div>

      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="mt-2 px-5 py-2.5 bg-glacier text-white text-sm font-semibold rounded-xl hover:bg-glacier/90 transition-colors"
        >
          {actionLabel}
        </button>
      )}
    </div>
  )
}
