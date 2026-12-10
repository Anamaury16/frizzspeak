import { useState } from 'react'
import { Check, Lock } from 'lucide-react'
import PageHeader from '../../components/layout/PageHeader'
import { useToast } from '../../contexts/ToastContext'
import { useAuth, useEnrollment } from '../../contexts/AuthContext'
import { updateStudyMode } from '../../services/user'
import type { StudyMode } from '../../types'

interface ModalityOption {
  value: StudyMode
  label: string
  detail: string
}

const MODALITY_OPTIONS: ModalityOption[] = [
  {
    value: 'intensive',
    label: 'Intensiva',
    detail: '1 clase al día · 6 días por nivel',
  },
  {
    value: 'semi_intensive',
    label: 'Semi-intensiva',
    detail: '1 clase cada 2 días · unos 11 días por nivel',
  },
  {
    value: 'extended',
    label: 'Extendida',
    detail: '3 clases por semana · 2 semanas por nivel',
  },
]

interface PlanCardProps {
  flag: string
  name: string
  description: string
  available: boolean
  isActive: boolean
  comingSoon?: boolean
  children?: React.ReactNode
}

function PlanCard({ flag, name, description, available, isActive, comingSoon, children }: PlanCardProps) {
  if (!available) {
    return (
      <div className="rounded-2xl border border-ice bg-white opacity-60 p-5 max-w-sm mx-auto w-full">
        <div className="flex items-center gap-3 mb-3">
          <span className="text-3xl">{flag}</span>
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-heading text-lg font-bold text-night/50">{name}</h3>
              {comingSoon && (
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-ice text-night/40">
                  Próximamente
                </span>
              )}
            </div>
            <p className="text-sm text-night/35">{description}</p>
          </div>
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {['A1', 'A2', 'B1', 'B2', 'C1'].map((l) => (
            <span
              key={l}
              className="text-xs font-semibold px-2 py-0.5 rounded-full bg-ice text-night/25"
            >
              {l}
            </span>
          ))}
        </div>
        <div className="mt-4 flex items-center gap-2 text-night/30 text-sm">
          <Lock className="w-4 h-4" />
          <span>No disponible aún</span>
        </div>
      </div>
    )
  }

  return (
    <div
      className={`rounded-2xl max-w-sm mx-auto w-full overflow-hidden shadow-md ${
        isActive ? 'ring-2 ring-glacier/40' : 'border border-ice'
      }`}
    >
      {/* Header */}
      <div className={`p-5 ${isActive ? 'gradient-glacier text-white' : 'bg-white'}`}>
        <div className="flex items-start gap-3">
          <span className="text-3xl">{flag}</span>
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap mb-0.5">
              <h3
                className={`font-heading text-lg font-bold ${
                  isActive ? 'text-white' : 'text-night'
                }`}
              >
                {name}
              </h3>
              {isActive && (
                <span className="inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full bg-white/20 text-white">
                  <Check className="w-3 h-3" />
                  Inscrito
                </span>
              )}
            </div>
            <p className={`text-sm ${isActive ? 'text-white/75' : 'text-night/50'}`}>
              {description}
            </p>
          </div>
        </div>

        <div className="flex gap-1.5 flex-wrap mt-3">
          {['A1', 'A2', 'B1', 'B2', 'C1'].map((l) => (
            <span
              key={l}
              className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                isActive ? 'bg-white/20 text-white' : 'bg-ice text-night/50'
              }`}
            >
              {l}
            </span>
          ))}
        </div>
      </div>

      {/* Modality section */}
      {children && <div className="bg-white border-t border-ice">{children}</div>}
    </div>
  )
}

export default function PlanesPage() {
  const { showToast } = useToast()
  const { refreshEnrollment } = useAuth()
  const enrollment = useEnrollment()

  const currentMode = enrollment.studyMode
  const [selectedMode, setSelectedMode] = useState<StudyMode>(currentMode)
  const [saving, setSaving] = useState(false)

  const isMidModule = enrollment.currentDayNumber > 1
  const modeChanged = selectedMode !== currentMode

  async function handleConfirmModality() {
    if (isMidModule) {
      showToast('Puedes cambiar la modalidad solo entre módulos', 'info')
      return
    }
    if (!modeChanged) {
      showToast('Ya estás usando esa modalidad', 'info')
      return
    }
    setSaving(true)
    try {
      await updateStudyMode(enrollment.id, selectedMode)
      await refreshEnrollment()
      showToast('Modalidad actualizada', 'success')
    } catch {
      showToast('Error al actualizar la modalidad', 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
    <PageHeader title="Plan de estudios" backTo="/ajustes" backLabel="Ajustes" />
    <div className="max-w-4xl mx-auto px-4 md:px-6 py-6 pb-24">

      <div className="flex flex-col gap-5 items-center">
        {/* ── Inglés (active) ──────────────────────────── */}
        <PlanCard
          flag="🇬🇧"
          name="Inglés"
          description="Aprende inglés desde cero hasta nivel C1"
          available
          isActive
        >
          {/* Modality picker */}
          <div className="p-5">
            <p className="text-xs font-semibold text-night/50 uppercase tracking-wide mb-3">
              Modalidad
            </p>

            <div className="space-y-2 mb-4">
              {MODALITY_OPTIONS.map((opt) => {
                const active = selectedMode === opt.value
                return (
                  <button
                    key={opt.value}
                    onClick={() => setSelectedMode(opt.value)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border text-left transition-all focus:outline-none focus:ring-2 focus:ring-glacier/50 ${
                      active
                        ? 'border-glacier bg-glacier/5'
                        : 'border-ice bg-snow hover:border-glacier/30'
                    }`}
                  >
                    <span
                      className={`w-4 h-4 rounded-full border-2 shrink-0 flex items-center justify-center transition-colors ${
                        active
                          ? 'border-glacier bg-glacier'
                          : 'border-night/25 bg-white'
                      }`}
                    >
                      {active && <span className="w-1.5 h-1.5 rounded-full bg-white block" />}
                    </span>
                    <div>
                      <p
                        className={`text-sm font-semibold ${
                          active ? 'text-glacier' : 'text-night'
                        }`}
                      >
                        {opt.label}
                      </p>
                      <p className="text-xs text-night/40">{opt.detail}</p>
                    </div>
                  </button>
                )
              })}
            </div>

            {isMidModule && (
              <div className="mb-3 p-3 rounded-xl bg-amber-50 border border-amber-200">
                <p className="text-xs text-amber-700 leading-relaxed">
                  Estás a mitad del Módulo {enrollment.currentLevel}. Podrás cambiar la
                  modalidad al terminar el módulo.
                </p>
              </div>
            )}

            <button
              onClick={handleConfirmModality}
              disabled={saving || isMidModule || !modeChanged}
              className="w-full py-2.5 rounded-xl text-sm font-semibold transition-all focus:outline-none focus:ring-2 focus:ring-glacier/50 disabled:opacity-50 disabled:cursor-not-allowed bg-glacier text-white hover:bg-glacier/90"
            >
              {saving ? 'Guardando…' : 'Confirmar modalidad'}
            </button>
          </div>
        </PlanCard>

        {/* ── Português (locked) ───────────────────────── */}
        <PlanCard
          flag="🇵🇹"
          name="Português"
          description="Aprende portugués desde cero hasta nivel C1"
          available={false}
          isActive={false}
          comingSoon
        />

        {/* ── Français (locked) ────────────────────────── */}
        <PlanCard
          flag="🇫🇷"
          name="Français"
          description="Aprende francés desde cero hasta nivel C1"
          available={false}
          isActive={false}
          comingSoon
        />
      </div>
    </div>
    </>
  )
}
