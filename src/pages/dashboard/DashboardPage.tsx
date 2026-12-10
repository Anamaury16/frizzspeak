import { useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import DashboardGreeting from '../../components/dashboard/DashboardGreeting'
import TodayCard from '../../components/dashboard/TodayCard'
import TipCard from '../../components/dashboard/TipCard'
import ModuleSection from '../../components/dashboard/ModuleSection'
import LevelUpModal from '../../components/ui/LevelUpModal'
import { Trophy } from 'lucide-react'

export default function DashboardPage() {
  const { user } = useAuth()
  const [showLevelUp, setShowLevelUp] = useState(false)

  return (
    <div className="min-h-[calc(100vh-5rem)] flex flex-col pb-24 md:pb-10">
      <DashboardGreeting
        firstName={user?.fullName?.split(' ')[0] ?? ''}
        context="Inglés · Módulo A1 · Día 1 · Bloque 1 de 8"
      />

      <div className="flex-1 px-10 md:px-16 mt-6 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <TodayCard />
          <TipCard />
        </div>
        <ModuleSection />

        {/* Botón de prueba — quitar cuando esté integrado con la lógica real */}
        <div className="flex justify-center pt-2">
          <button
            onClick={() => setShowLevelUp(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold text-white/90 transition hover:opacity-90"
            style={{ background: 'linear-gradient(135deg,#1E88FF,#8B5CF6)' }}
          >
            <Trophy className="w-4 h-4" />
            Vista previa: subir de nivel
          </button>
        </div>
      </div>

      {showLevelUp && (
        <LevelUpModal
          completedLevel="A1"
          nextLevel="A2"
          onClose={() => setShowLevelUp(false)}
        />
      )}
    </div>
  )
}
