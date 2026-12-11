import { useState, useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import MobileBottomBar from './MobileBottomBar'
import { usePendingCounts } from './usePendingCounts'

/**
 * Listen to the sidebar collapsed state via a custom storage event
 * so the main content area shifts correctly.
 */
function useSidebarCollapsed() {
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    try { return localStorage.getItem('nav-collapsed') === 'true' } catch { return false }
  })

  useEffect(() => {
    // Cross-tab sync
    function onStorage(e: StorageEvent) {
      if (e.key === 'nav-collapsed') {
        setCollapsed(e.newValue === 'true')
      }
    }
    // Same-tab sync via custom event dispatched by Sidebar
    function onCustom(e: Event) {
      setCollapsed((e as CustomEvent<boolean>).detail)
    }
    window.addEventListener('storage', onStorage)
    window.addEventListener('nav-collapsed-change', onCustom)
    return () => {
      window.removeEventListener('storage', onStorage)
      window.removeEventListener('nav-collapsed-change', onCustom)
    }
  }, [])

  return collapsed
}

export default function AppLayout() {
  const sidebarCollapsed = useSidebarCollapsed()
  const pending = usePendingCounts()

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--app-bg)' }}>

      {/* Desktop sidebar — fixed, hidden on mobile */}
      <Sidebar pending={pending} />

      {/* Main content — shifts right to clear the fixed sidebar on desktop */}
      <div
        className={`flex-1 min-w-0 flex flex-col min-h-screen transition-all duration-200 ${
          sidebarCollapsed ? 'lg:ml-16' : 'lg:ml-64'
        }`}
      >
        <main className="flex-1 pb-20 lg:pb-0">
          <Outlet />
        </main>
      </div>

      {/* Mobile bottom navigation bar */}
      <MobileBottomBar pending={pending} />

    </div>
  )
}
