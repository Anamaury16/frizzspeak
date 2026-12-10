import { CheckCircle2, XCircle, Info } from 'lucide-react'
import { useToastList } from '../../contexts/ToastContext'
import type { Toast } from '../../contexts/ToastContext'

const typeStyles: Record<Toast['type'], string> = {
  success: 'bg-success',
  error:   'bg-error',
  info:    'bg-glacier',
}

const TypeIcon = ({ type }: { type: Toast['type'] }) => {
  if (type === 'success') return <CheckCircle2 className="w-4 h-4 shrink-0" />
  if (type === 'error')   return <XCircle className="w-4 h-4 shrink-0" />
  return <Info className="w-4 h-4 shrink-0" />
}

export default function ToastRenderer() {
  const toasts = useToastList()

  if (toasts.length === 0) return null

  return (
    <div className="fixed bottom-4 right-4 z-[9999] flex flex-col gap-2 lg:bottom-6 lg:right-6">
      {toasts.map(toast => (
        <div
          key={toast.id}
          className={`
            flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg text-white text-sm font-medium
            max-w-xs animate-in fade-in slide-in-from-bottom-2 duration-200
            ${typeStyles[toast.type]}
          `}
        >
          <TypeIcon type={toast.type} />
          <span className="flex-1">{toast.message}</span>
        </div>
      ))}
    </div>
  )
}
