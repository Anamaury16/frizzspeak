import { useState, useRef, useEffect } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  Home, Map, Layers, BookOpen, Gamepad2,
  Headphones, NotebookPen, TrendingUp, Award,
  Settings, LogOut,
  ChevronLeft, ChevronRight,
  ChevronDown, Check,
} from 'lucide-react'
import AppBrand from '../ui/AppBrand'
import type { PendingCounts } from './usePendingCounts'
import { useAuth, useEnrollment } from '../../contexts/AuthContext'

// ─── Nav structure ────────────────────────────────────────────────────────────

interface NavItem {
  to: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  badge?: number
  end?: boolean
}

const learnItems: NavItem[] = [
  { to: '/',         label: 'Inicio',       icon: Home,        end: true },
  { to: '/ruta',     label: 'Mi ruta',      icon: Map },
  { to: '/repaso',   label: 'Repaso',       icon: Layers },
  { to: '/palabras', label: 'Palabras',     icon: BookOpen },
  { to: '/juegos',   label: 'Juegos',       icon: Gamepad2 },
]

const workItems: NavItem[] = [
  { to: '/tareas',   label: 'Tareas',       icon: Headphones },
  { to: '/notas',    label: 'Notas',        icon: NotebookPen },
]

const progressItems: NavItem[] = [
  { to: '/progreso',     label: 'Progreso',     icon: TrendingUp },
  { to: '/certificados', label: 'Certificados', icon: Award },
]

// ─── Plan data ────────────────────────────────────────────────────────────────

const plans = [
  { id: 'english',    flag: '🇬🇧', name: 'Inglés',                 available: true },
  { id: 'portuguese', flag: '🇵🇹', name: 'Português',             available: false },
  { id: 'french',     flag: '🇫🇷', name: 'Français',              available: false },
]

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getInitials(name: string) {
  return name
    .split(' ')
    .slice(0, 2)
    .map(w => w[0])
    .join('')
    .toUpperCase()
}

function SectionLabel({ label }: { label: string }) {
  return (
    <p className="px-3 pt-4 pb-1 text-[10px] font-semibold uppercase tracking-widest text-night/35 select-none">
      {label}
    </p>
  )
}

// ─── Single nav item ──────────────────────────────────────────────────────────

function NavItem({
  item,
  collapsed,
}: {
  item: NavItem
  collapsed: boolean
}) {
  const Icon = item.icon

  return (
    <NavLink
      to={item.to}
      end={item.end}
      title={collapsed ? item.label : undefined}
      className={({ isActive }) =>
        `group relative flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors ${
          isActive
            ? 'bg-ice text-glacier font-semibold'
            : 'text-night/60 hover:bg-snow hover:text-night font-medium'
        } ${collapsed ? 'justify-center' : ''}`
      }
    >
      {({ isActive }) => (
        <>
          <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-glacier' : ''}`} />

          {!collapsed && (
            <>
              <span className="flex-1 text-sm truncate">{item.label}</span>
              {item.badge && item.badge > 0 ? (
                <span className="flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-glacier text-white text-[10px] font-bold leading-none">
                  {item.badge}
                </span>
              ) : null}
            </>
          )}

          {/* Tooltip when collapsed */}
          {collapsed && (
            <span className="pointer-events-none absolute left-full ml-2 z-50 whitespace-nowrap rounded-xl bg-night text-white text-xs font-medium px-2.5 py-1.5 opacity-0 group-hover:opacity-100 transition-opacity shadow-lg">
              {item.label}
              {item.badge && item.badge > 0 ? ` (${item.badge})` : ''}
            </span>
          )}

          {/* Collapsed badge dot */}
          {collapsed && item.badge && item.badge > 0 ? (
            <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-glacier border-2 border-white" />
          ) : null}
        </>
      )}
    </NavLink>
  )
}

// ─── Plan selector ────────────────────────────────────────────────────────────

function PlanSelector({ collapsed }: { collapsed: boolean }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()
  const activePlan = plans[0]
  const { currentLevel } = useEnrollment()

  useEffect(() => {
    function onOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    if (open) document.addEventListener('mousedown', onOutside)
    return () => document.removeEventListener('mousedown', onOutside)
  }, [open])

  if (collapsed) {
    return (
      <div className="px-2 py-1">
        <button
          title="Cambiar plan"
          onClick={() => setOpen(v => !v)}
          className="w-full flex justify-center items-center py-2 rounded-xl hover:bg-ice transition-colors text-xl"
        >
          {activePlan.flag}
        </button>
      </div>
    )
  }

  return (
    <div ref={ref} className="relative px-3 py-2">
      <button
        onClick={() => setOpen(v => !v)}
        className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl bg-ice hover:bg-glacier/10 transition-colors text-sm font-medium text-night"
      >
        <span className="text-base">{activePlan.flag}</span>
        <span className="flex-1 text-left truncate">
          {activePlan.name} · {currentLevel}
        </span>
        <ChevronDown className={`w-4 h-4 text-night/40 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute top-full left-3 right-3 mt-1 bg-white rounded-2xl shadow-lg border border-ice z-50 py-1.5 overflow-hidden">
          {plans.map(plan => (
            <button
              key={plan.id}
              disabled={!plan.available}
              onClick={() => {
                if (plan.available) setOpen(false)
              }}
              className={`w-full flex items-center gap-2.5 px-3 py-2 text-sm transition-colors ${
                plan.available
                  ? 'hover:bg-ice text-night'
                  : 'opacity-50 cursor-not-allowed text-night/50'
              }`}
            >
              <span className="text-base w-5">{plan.flag}</span>
              <span className="flex-1 text-left">{plan.name}{plan.id === activePlan.id ? ` · ${currentLevel}` : ''}</span>
              {plan.id === activePlan.id && plan.available && (
                <Check className="w-4 h-4 text-glacier shrink-0" />
              )}
              {!plan.available && (
                <span className="text-[10px] bg-night/10 text-night/50 px-1.5 py-0.5 rounded-full font-medium">
                  Próximamente
                </span>
              )}
            </button>
          ))}

          <div className="border-t border-ice my-1" />

          <button
            onClick={() => { navigate('/planes'); setOpen(false) }}
            className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-glacier font-medium hover:bg-ice transition-colors"
          >
            Explorar planes
          </button>
        </div>
      )}
    </div>
  )
}

// ─── Sidebar ──────────────────────────────────────────────────────────────────

export default function Sidebar({ pending }: { pending: PendingCounts }) {
  const badges: Record<string, number> = { '/repaso': pending.flashcards, '/tareas': pending.tasks }
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const [collapsed, setCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem('nav-collapsed') === 'true'
    } catch {
      return false
    }
  })

  function toggleCollapsed() {
    const next = !collapsed
    setCollapsed(next)
    try {
      localStorage.setItem('nav-collapsed', String(next))
      // Notify sibling components in the same tab
      window.dispatchEvent(new CustomEvent('nav-collapsed-change', { detail: next }))
    } catch {}
  }

  async function handleLogout() {
    await logout()
    navigate('/login', { replace: true })
  }

  const initials = user?.fullName ? getInitials(user.fullName) : '?'

  return (
    <aside
      className={`
        hidden lg:flex flex-col fixed top-0 left-0 h-screen z-40
        bg-white border-r border-ice transition-all duration-200
        ${collapsed ? 'w-16' : 'w-64'}
      `}
    >
      {/* Top: brand + collapse toggle */}
      <div className="flex items-center justify-between px-3 h-16 shrink-0 border-b border-ice">
        {!collapsed && (
          <div className="pl-1">
            <AppBrand size="sm" />
          </div>
        )}
        <button
          onClick={toggleCollapsed}
          className={`flex items-center justify-center w-8 h-8 rounded-xl hover:bg-ice transition-colors text-night/40 hover:text-night ${collapsed ? 'mx-auto' : 'ml-auto'}`}
          title={collapsed ? 'Expandir menú' : 'Colapsar menú'}
          aria-label={collapsed ? 'Expandir menú' : 'Colapsar menú'}
        >
          {collapsed
            ? <ChevronRight className="w-4 h-4" />
            : <ChevronLeft  className="w-4 h-4" />}
        </button>
      </div>

      {/* Plan selector */}
      <PlanSelector collapsed={collapsed} />

      {/* Scrollable nav */}
      <nav className="flex-1 overflow-y-auto px-2 pb-2">
        {!collapsed && <SectionLabel label="Aprender" />}
        {learnItems.map(item => (
          <NavItem key={item.to} item={{ ...item, badge: badges[item.to] }} collapsed={collapsed} />
        ))}

        {!collapsed && <SectionLabel label="Mi trabajo" />}
        {collapsed && <div className="my-1 border-t border-ice/60 mx-2" />}
        {workItems.map(item => (
          <NavItem key={item.to} item={{ ...item, badge: badges[item.to] }} collapsed={collapsed} />
        ))}

        {!collapsed && <SectionLabel label="Mi avance" />}
        {collapsed && <div className="my-1 border-t border-ice/60 mx-2" />}
        {progressItems.map(item => (
          <NavItem key={item.to} item={{ ...item, badge: badges[item.to] }} collapsed={collapsed} />
        ))}
      </nav>

      {/* Bottom: settings + user */}
      <div className="shrink-0 border-t border-ice px-2 py-3 flex flex-col gap-1">

        {/* Settings */}
        <NavLink
          to="/ajustes"
          title={collapsed ? 'Ajustes' : undefined}
          className={({ isActive }) =>
            `group relative flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors ${
              isActive
                ? 'bg-ice text-glacier font-semibold'
                : 'text-night/60 hover:bg-snow hover:text-night font-medium'
            } ${collapsed ? 'justify-center' : ''}`
          }
        >
          <Settings className="w-5 h-5 shrink-0" />
          {!collapsed && <span className="text-sm">Ajustes</span>}
          {collapsed && (
            <span className="pointer-events-none absolute left-full ml-2 z-50 whitespace-nowrap rounded-xl bg-night text-white text-xs font-medium px-2.5 py-1.5 opacity-0 group-hover:opacity-100 transition-opacity shadow-lg">
              Ajustes
            </span>
          )}
        </NavLink>

        {/* User row */}
        <div className={`flex items-center gap-2.5 px-3 py-2 ${collapsed ? 'justify-center' : ''}`}>
          {/* Avatar */}
          <div className="w-8 h-8 rounded-full bg-glacier/20 text-glacier flex items-center justify-center text-xs font-bold shrink-0">
            {initials}
          </div>

          {!collapsed && (
            <>
              <span className="flex-1 text-sm font-medium text-night truncate">
                {user?.fullName ?? 'Usuario'}
              </span>
              <button
                onClick={handleLogout}
                title="Cerrar sesión"
                className="flex items-center justify-center w-7 h-7 rounded-lg text-night/30 hover:text-night hover:bg-ice transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          )}
        </div>

      </div>
    </aside>
  )
}
