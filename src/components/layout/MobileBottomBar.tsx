import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { Home, Map, Layers, NotebookPen, MoreHorizontal } from 'lucide-react'
import MobileMoreSheet from './MobileMoreSheet'
import type { PendingCounts } from './usePendingCounts'

const mainItems = [
  { to: '/',       label: 'Inicio',  icon: Home, end: true },
  { to: '/ruta',   label: 'Mi ruta', icon: Map, end: false },
  { to: '/repaso', label: 'Repaso',  icon: Layers, end: false },
  { to: '/notas',  label: 'Notas',   icon: NotebookPen, end: false },
]

export default function MobileBottomBar({ pending }: { pending: PendingCounts }) {
  // "Más" agrupa las tareas pendientes
  const moreBadge = pending.tasks
  const [sheetOpen, setSheetOpen] = useState(false)

  return (
    <>
      <nav
        className="fixed bottom-0 inset-x-0 z-40 lg:hidden border-t border-ice"
        style={{ background: 'color-mix(in srgb, var(--surface) 92%, transparent)', backdropFilter: 'blur(16px)' }}
      >
        <div className="flex" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>

          {mainItems.map(({ to, label, icon: Icon, end }) => {
            const badge = to === '/repaso' ? pending.flashcards : 0
            return (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex-1 flex flex-col items-center justify-center py-2.5 gap-0.5 min-h-[56px] transition-colors ${
                  isActive ? 'text-glacier' : 'text-night/40'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div className="relative">
                    <div className={`p-1 rounded-lg transition-colors ${isActive ? 'bg-glacier/10' : ''}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    {badge > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 flex items-center justify-center min-w-[16px] h-4 px-0.5 rounded-full bg-glacier text-white text-[9px] font-bold border-2 border-white">
                        {badge}
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] font-medium">{label}</span>
                </>
              )}
            </NavLink>
            )
          })}

          {/* "Más" button */}
          <button
            onClick={() => setSheetOpen(true)}
            className={`flex-1 flex flex-col items-center justify-center py-2.5 gap-0.5 min-h-[56px] transition-colors ${
              sheetOpen ? 'text-glacier' : 'text-night/40'
            }`}
          >
            <div className="relative">
              <div className={`p-1 rounded-lg transition-colors ${sheetOpen ? 'bg-glacier/10' : ''}`}>
                <MoreHorizontal className="w-5 h-5" />
              </div>
              {moreBadge > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex items-center justify-center min-w-[16px] h-4 px-0.5 rounded-full bg-glacier text-white text-[9px] font-bold border-2 border-white">
                  {moreBadge}
                </span>
              )}
            </div>
            <span className="text-[10px] font-medium">Más</span>
          </button>

        </div>
      </nav>

      <MobileMoreSheet pendingTasks={pending.tasks} open={sheetOpen} onClose={() => setSheetOpen(false)} />
    </>
  )
}
