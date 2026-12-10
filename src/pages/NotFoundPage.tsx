import { Link } from 'react-router-dom'
import { Home, Compass } from 'lucide-react'

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-snow flex flex-col items-center justify-center px-6 text-center gap-6">
      <div className="w-20 h-20 rounded-3xl bg-ice flex items-center justify-center">
        <Compass className="w-10 h-10 text-glacier" />
      </div>
      <div className="flex flex-col gap-2">
        <h1 className="font-heading font-bold text-3xl text-night">Página no encontrada</h1>
        <p className="text-night/50 text-base max-w-xs">
          La página que buscas no existe o fue movida.
        </p>
      </div>
      <Link
        to="/"
        className="flex items-center gap-2 px-6 py-3 rounded-xl bg-glacier text-white font-semibold text-sm hover:bg-glacier/90 transition-colors"
      >
        <Home className="w-4 h-4" />
        Volver al inicio
      </Link>
    </div>
  )
}
