import { useEffect } from 'react'
import { useNavigate, NavLink } from 'react-router-dom'
import {
  BookOpen, Gamepad2, Headphones, TrendingUp, Award,
  MessageCircle, Settings, Map, LogOut, X, History, GraduationCap,
} from 'lucide-react'
import { useAuth, useEnrollment } from '../../contexts/AuthContext'
import Avatar from '../ui/Avatar'

interface MobileMoreSheetProps {
  open: boolean
  pendingTasks: number
  onClose: () => void
}

const gridItems = [
  { to: '/lecciones',    label: 'Lecciones extra', icon: GraduationCap },
  { to: '/palabras',     label: 'Palabras',     icon: BookOpen },
  { to: '/conversacion', label: 'Conversación',  icon: MessageCircle },
  { to: '/juegos',       label: 'Juegos',        icon: Gamepad2 },
  { to: '/tareas',       label: 'Tareas',        icon: Headphones },
  { to: '/historial',    label: 'Historial',     icon: History },
  { to: '/progreso',     label: 'Progreso',      icon: TrendingUp },
  { to: '/certificados', label: 'Certificados',  icon: Award },
  { to: '/ajustes',      label: 'Ajustes',       icon: Settings },
  { to: '/planes',       label: 'Planes',        icon: Map },
]

export default function MobileMoreSheet({ open, pendingTasks, onClose }: MobileMoreSheetProps) {
  const { user, logout } = useAuth()
  const { currentLevel } = useEnrollment()
  const navigate = useNavigate()

  // Lock body scroll while sheet is open
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [open])

  async function handleLogout() {
    onClose()
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-40 bg-black/40 transition-opacity duration-300 lg:hidden ${
          open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Sheet */}
      <div
        className={`
          fixed bottom-0 inset-x-0 z-50 bg-white rounded-t-3xl shadow-2xl
          transition-transform duration-300 ease-out lg:hidden
          ${open ? 'translate-y-0' : 'translate-y-full'}
        `}
      >
        {/* Handle bar */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 rounded-full bg-night/15" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-ice">
          <div className="flex items-center gap-2.5">
            <span className="text-lg">🇬🇧</span>
            <div>
              <p className="text-sm font-semibold text-night">Inglés · {currentLevel}</p>
              <p className="text-xs text-night/40">Plan activo</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex items-center justify-center w-8 h-8 rounded-xl bg-ice text-night/50 hover:text-night transition-colors"
            aria-label="Cerrar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Grid of items */}
        <div className="grid grid-cols-3 gap-3 px-5 py-5">
          {gridItems.map(({ to, label, icon: Icon }) => {
            const badge = to === '/tareas' ? pendingTasks : 0
            return (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) =>
                `relative flex flex-col items-center gap-2 py-4 rounded-2xl transition-colors ${
                  isActive ? 'bg-ice text-glacier' : 'bg-snow text-night/60 hover:bg-ice hover:text-night'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className={`w-6 h-6 ${isActive ? 'text-glacier' : ''}`} />
                  <span className="text-xs font-medium text-center leading-tight">{label}</span>
                  {badge > 0 && (
                    <span className="absolute top-2 right-2 flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-glacier text-white text-[10px] font-bold">
                      {badge}
                    </span>
                  )}
                </>
              )}
            </NavLink>
            )
          })}
        </div>

        {/* Logout */}
        <div className="px-5 pb-8">
          <div className="flex items-center justify-between bg-snow rounded-2xl px-4 py-3">
            <div className="flex items-center gap-3">
              <Avatar className="w-8 h-8 text-xs" />
              <span className="text-sm font-medium text-night truncate max-w-[160px]">
                {user?.fullName ?? 'Usuario'}
              </span>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 text-xs text-night/40 hover:text-night transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Salir</span>
            </button>
          </div>
        </div>
      </div>
    </>
  )
}
