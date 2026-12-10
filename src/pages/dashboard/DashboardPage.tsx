import { useEffect, useState } from 'react'
import { useAuth, useEnrollment } from '../../contexts/AuthContext'
import DashboardGreeting from '../../components/dashboard/DashboardGreeting'
import TodayCard from '../../components/dashboard/TodayCard'
import TipCard from '../../components/dashboard/TipCard'
import ModuleSection from '../../components/dashboard/ModuleSection'
import SkeletonCard from '../../components/ui/SkeletonCard'
import { getModule, moduleIdFor } from '../../services/curriculum'
import { getModuleProgress } from '../../services/progress'
import type { ModuleProgress } from '../../types'

export default function DashboardPage() {
  const { user } = useAuth()
  const enrollment = useEnrollment()
  const [progress, setProgress] = useState<ModuleProgress | null>(null)
  const [failed, setFailed] = useState(false)

  const module = getModule(moduleIdFor(enrollment.currentLevel))

  useEffect(() => {
    let cancelled = false
    getModuleProgress(enrollment, moduleIdFor(enrollment.currentLevel))
      .then(p => { if (!cancelled) setProgress(p) })
      .catch(err => {
        console.error(err)
        if (!cancelled) setFailed(true)
      })
    return () => { cancelled = true }
  }, [enrollment])

  const today = module?.days.find(d => progress?.dayProgress[d.id].status !== 'completed') ?? null

  return (
    <div className="min-h-[calc(100vh-5rem)] flex flex-col pb-24 md:pb-10">
      <DashboardGreeting
        firstName={user?.fullName?.split(' ')[0] ?? ''}
        context={`Inglés · Módulo ${enrollment.currentLevel} · Día ${enrollment.currentDayNumber}`}
      />

      <div className="flex-1 px-4 sm:px-10 md:px-16 mt-6 space-y-6">
        {failed && (
          <p className="text-sm text-error bg-error/10 rounded-2xl p-4">
            No pudimos cargar tu progreso. Revisa tu conexión y recarga la página.
          </p>
        )}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {progress
            ? <TodayCard level={enrollment.currentLevel} day={today} progress={progress} />
            : !failed && <SkeletonCard lines={4} />}
          <TipCard />
        </div>
        {module && progress && <ModuleSection module={module} progress={progress} />}
      </div>
    </div>
  )
}
