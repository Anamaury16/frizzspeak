import { useState } from 'react'
import { BookOpen, X, ChevronRight, Lock, CheckCircle2 } from 'lucide-react'
import LevelCard, { type LevelData } from '../../components/course/LevelCard'

const LEVELS: LevelData[] = [
  {
    level: 'A1',
    title: 'Principiante',
    description: 'Saludos, presentaciones, números, colores y rutinas básicas del día a día.',
    color: '#22D3EE',
    gradient: 'linear-gradient(135deg, #22D3EE, #38BDF8)',
    daysCompleted: 1,
    totalDays: 6,
    status: 'in_progress',
  },
  {
    level: 'A2',
    title: 'Elemental',
    description: 'Conversaciones simples, compras, viajes y describir personas y lugares.',
    color: '#38BDF8',
    gradient: 'linear-gradient(135deg, #38BDF8, #1E88FF)',
    daysCompleted: 0,
    totalDays: 6,
    status: 'locked',
  },
  {
    level: 'B1',
    title: 'Intermedio',
    description: 'Opiniones, experiencias pasadas, planes futuros y vocabulario laboral.',
    color: '#1E88FF',
    gradient: 'linear-gradient(135deg, #1E88FF, #6366F1)',
    daysCompleted: 0,
    totalDays: 6,
    status: 'locked',
  },
  {
    level: 'B2',
    title: 'Intermedio alto',
    description: 'Argumentación, noticias, textos complejos y fluidez conversacional.',
    color: '#8B5CF6',
    gradient: 'linear-gradient(135deg, #8B5CF6, #A855F7)',
    daysCompleted: 0,
    totalDays: 6,
    status: 'locked',
  },
  {
    level: 'C1',
    title: 'Avanzado',
    description: 'Expresión sofisticada, textos académicos, debates y matices del idioma.',
    color: '#EC4899',
    gradient: 'linear-gradient(135deg, #EC4899, #F43F5E)',
    daysCompleted: 0,
    totalDays: 6,
    status: 'locked',
  },
]

const MODULE_DAYS = [
  { n: 1, label: 'Saludos y presentaciones',   status: 'in_progress' as const },
  { n: 2, label: 'Números y colores',           status: 'locked'      as const },
  { n: 3, label: 'Familia y personas',          status: 'locked'      as const },
  { n: 4, label: 'Comida y bebida',             status: 'locked'      as const },
  { n: 5, label: 'Lugares y direcciones',       status: 'locked'      as const },
  { n: 6, label: 'Repaso y simulacro',          status: 'locked'      as const },
]

function DayRow({ n, label, status, color, gradient }: {
  n: number; label: string
  status: 'in_progress' | 'locked' | 'completed'
  color: string; gradient: string
}) {
  const isActive    = status === 'in_progress'
  const isLocked    = status === 'locked'
  const isCompleted = status === 'completed'

  return (
    <div className={`flex items-center gap-4 rounded-2xl px-4 py-3.5 bg-white border border-transparent
      transition-all duration-200
      ${isLocked ? 'opacity-60 cursor-default' : 'cursor-pointer hover:shadow-[0_6px_20px_rgba(0,0,0,0.08)] hover:-translate-y-0.5 shadow-[0_2px_8px_rgba(0,0,0,0.04)]'}
    `}>
      <div className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-extrabold shrink-0"
        style={
          isCompleted ? { background: gradient, color: 'white' }
          : isActive   ? { background: gradient, color: 'white' }
          : { background: '#F3F4F6', color: '#9CA3AF' }
        }
      >
        {isLocked ? <Lock className="w-4 h-4" /> : isCompleted ? <CheckCircle2 className="w-4 h-4" /> : n}
      </div>
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-semibold truncate ${isLocked ? 'text-night/35' : 'text-night'}`}>
          Día {n}: {label}
        </p>
        {isLocked   && <p className="text-xs text-night/30 mt-0.5">Completa el día {n-1} para desbloquear</p>}
        {isActive   && <p className="text-xs font-medium mt-0.5" style={{ color }}>En curso</p>}
        {isCompleted && <p className="text-xs font-medium text-green-500 mt-0.5">Completado</p>}
      </div>
      {!isLocked && <ChevronRight className="w-4 h-4 shrink-0" style={{ color }} />}
    </div>
  )
}

export default function CoursePage() {
  const [selected, setSelected] = useState<LevelData | null>(null)

  return (
    <div className="min-h-screen pb-24 md:pb-10">

      {/* Header de sección */}
      <div className="px-10 md:px-16 pt-10 pb-6">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg,#1E88FF,#8B5CF6)' }}>
            <BookOpen className="w-4 h-4 text-white" />
          </div>
          <span className="text-xs font-bold uppercase tracking-widest text-night/40">Inglés</span>
        </div>
        <h1 className="text-3xl md:text-4xl font-extrabold font-heading text-night">Tu programa</h1>
        <p className="text-night/50 text-sm mt-1">5 módulos · A1 a C1 · Alineado al MCER</p>
      </div>

      {/* Línea de tiempo + tarjetas */}
      <div className="px-10 md:px-16">
        <div className="relative">
          {/* Línea vertical conectora */}
          <div className="absolute left-[1.75rem] top-8 bottom-8 w-0.5 hidden md:block"
            style={{ background: 'linear-gradient(180deg,#22D3EE,#1E88FF,#8B5CF6,#EC4899)' }} />

          <div className="flex flex-col gap-4">
            {LEVELS.map((lvl) => (
              <LevelCard
                key={lvl.level}
                data={lvl}
                onClick={() => setSelected(lvl)}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Panel de detalle — slide-in desde la derecha */}
      {selected && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40 bg-night/30 backdrop-blur-sm"
            onClick={() => setSelected(null)}
          />

          {/* Drawer */}
          <div className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-md bg-white shadow-2xl flex flex-col
                          overflow-y-auto"
            style={{ animation: 'levelup-sub 0.3s ease both' }}
          >
            {/* Header del drawer */}
            <div className="sticky top-0 bg-white z-10 px-6 pt-6 pb-4 border-b border-gray-100">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center font-extrabold text-white font-heading"
                    style={{ background: selected.gradient }}>
                    {selected.level}
                  </div>
                  <div>
                    <p className="font-extrabold text-night font-heading">{selected.title}</p>
                    <p className="text-xs text-night/40">Módulo {selected.level}</p>
                  </div>
                </div>
                <button onClick={() => setSelected(null)}
                  className="w-8 h-8 rounded-full hover:bg-gray-100 flex items-center justify-center transition text-night/40">
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Barra de progreso */}
              <div className="mt-4">
                <div className="flex justify-between text-xs font-semibold mb-1.5"
                  style={{ color: selected.color }}>
                  <span>{selected.daysCompleted} / {selected.totalDays} días completados</span>
                  <span>{Math.round((selected.daysCompleted / selected.totalDays) * 100)}%</span>
                </div>
                <div className="h-2 rounded-full overflow-hidden" style={{ background: `${selected.color}20` }}>
                  <div className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${Math.round((selected.daysCompleted / selected.totalDays) * 100)}%`, background: selected.gradient }} />
                </div>
              </div>
            </div>

            {/* Lista de días */}
            <div className="flex-1 px-6 py-4 flex flex-col gap-3">
              <p className="text-xs font-bold uppercase tracking-widest text-night/30 mb-1">Días del módulo</p>
              {MODULE_DAYS.map(({ n, label, status }) => (
                <DayRow
                  key={n}
                  n={n}
                  label={label}
                  status={status}
                  color={selected.color}
                  gradient={selected.gradient}
                />
              ))}
            </div>

            {/* CTA */}
            <div className="px-6 pb-8 pt-2">
              <button
                className="w-full py-4 rounded-2xl text-white font-bold text-base flex items-center justify-center gap-2
                           shadow-lg hover:opacity-95 active:scale-[0.98] transition-all"
                style={{ background: selected.gradient }}
              >
                Ir al día en curso
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
