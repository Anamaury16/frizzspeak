import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'

interface PageHeaderProps {
  title: string
  subtitle?: string
  /** Ruta de "volver" — muestra una flecha a la izquierda del título */
  backTo?: string
  backLabel?: string
  /** Elemento opcional en el extremo derecho (botón, toggle, etc.) */
  action?: React.ReactNode
}

/**
 * Encabezado fijo (sticky) que no se mueve al hacer scroll.
 * Úsalo como primer hijo del componente de página, fuera del wrapper de contenido.
 */
export default function PageHeader({
  title,
  subtitle,
  backTo,
  backLabel = 'Volver',
  action,
}: PageHeaderProps) {
  return (
    <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-sm border-b border-ice">
      <div className="max-w-6xl mx-auto px-4 md:px-6 h-14 flex items-center gap-3">

        {backTo && (
          <Link
            to={backTo}
            className="flex items-center gap-1.5 text-sm text-night/50 hover:text-glacier transition-colors shrink-0 focus:outline-none focus:ring-2 focus:ring-glacier/50 rounded-lg px-1 -ml-1"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">{backLabel}</span>
          </Link>
        )}

        <div className="flex-1 min-w-0">
          <h1 className="font-heading font-bold text-lg text-night leading-tight truncate">
            {title}
          </h1>
          {subtitle && (
            <p className="text-night/40 text-xs leading-none mt-0.5 truncate">{subtitle}</p>
          )}
        </div>

        {action && <div className="shrink-0">{action}</div>}

      </div>
    </div>
  )
}
