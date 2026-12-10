import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'

export function ProtectedRoute() {
  const { user, loading, enrollment, refreshEnrollment, logout } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-snow">
        <div className="w-10 h-10 rounded-full border-4 border-glacier border-t-transparent animate-spin" />
      </div>
    )
  }

  if (!user) return <Navigate to="/login" replace />

  if (!enrollment) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-snow px-4 text-center">
        <h1 className="font-heading font-bold text-night text-xl">No pudimos cargar tu curso</h1>
        <p className="text-night/60 text-sm max-w-sm">
          Revisa tu conexión e inténtalo de nuevo.
        </p>
        <button
          onClick={() => void refreshEnrollment()}
          className="px-5 py-2.5 bg-glacier text-white text-sm font-semibold rounded-xl hover:bg-glacier/90 transition-colors"
        >
          Reintentar
        </button>
        <button onClick={() => void logout()} className="text-sm text-night/50 hover:text-night">
          Cerrar sesión
        </button>
      </div>
    )
  }

  return <Outlet />
}
