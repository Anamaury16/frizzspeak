import { useEffect, useRef } from 'react'
import { Star, ChevronRight } from 'lucide-react'

interface LevelUpModalProps {
  completedLevel: string
  nextLevel: string
  onClose: () => void
}

const CONFETTI_COLORS = [
  '#22D3EE', '#1E88FF', '#8B5CF6', '#EC4899',
  '#FBBF24', '#34D399', '#F472B6', '#60A5FA', '#A78BFA',
]

function Confetti() {
  const pieces = Array.from({ length: 80 }, (_, i) => {
    const color  = CONFETTI_COLORS[i % CONFETTI_COLORS.length]
    const left   = `${(i / 80) * 100 + (Math.random() - 0.5) * 8}%`
    const delay  = `${Math.random() * 2}s`
    const dur    = `${3.5 + Math.random() * 2.5}s`
    const w      = `${5 + Math.floor(Math.random() * 9)}px`
    const h      = Math.random() > 0.4 ? w : `${parseInt(w) * 2.5}px`
    const radius = Math.random() > 0.55 ? '50%' : Math.random() > 0.5 ? '2px' : '0'
    return { color, left, delay, dur, w, h, radius }
  })

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-50">
      {pieces.map((p, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            top: '-24px',
            left: p.left,
            width: p.w,
            height: p.h,
            background: p.color,
            borderRadius: p.radius,
            animation: `confetti-fall ${p.dur} ${p.delay} ease-in forwards`,
          }}
        />
      ))}
    </div>
  )
}

function Rings() {
  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
      {[0, 0.3, 0.6].map((delay, i) => (
        <div
          key={i}
          className="ring-expand absolute w-44 h-44 rounded-full"
          style={{
            border: '2px solid rgba(255,255,255,0.35)',
            animationDelay: `${delay + 0.5}s`,
          }}
        />
      ))}
    </div>
  )
}

export default function LevelUpModal({ completedLevel, nextLevel, onClose }: LevelUpModalProps) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    timerRef.current = setTimeout(onClose, 7200)
    return () => { if (timerRef.current) clearTimeout(timerRef.current) }
  }, [onClose])

  return (
    <>
      <Confetti />

      <div
        className="levelup-overlay fixed inset-0 z-40 flex flex-col items-center justify-center px-6 text-center select-none"
        style={{
          background: 'linear-gradient(160deg, #0B1E4D 0%, #1a2f6b 20%, #1E88FF 55%, #8B5CF6 80%, #EC4899 100%)',
        }}
        onClick={onClose}
      >
        {/* Orbes de fondo */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full opacity-20"
            style={{ background: 'radial-gradient(circle, #22D3EE, transparent 65%)' }} />
          <div className="absolute bottom-[-10%] right-[-5%] w-[400px] h-[400px] rounded-full opacity-20"
            style={{ background: 'radial-gradient(circle, #EC4899, transparent 65%)' }} />
          <div className="absolute top-[40%] left-[30%] w-[300px] h-[300px] rounded-full opacity-10"
            style={{ background: 'radial-gradient(circle, #FBBF24, transparent 65%)' }} />
        </div>

        {/* Badge con anillos y brillo */}
        <div className="levelup-badge relative mb-8">
          <Rings />

          {/* Halo pulsante */}
          <div
            className="levelup-pulse absolute inset-0 rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(34,211,238,0.5), transparent 70%)' }}
          />

          {/* Círculo principal */}
          <div
            className="relative w-32 h-32 rounded-full flex items-center justify-center mx-auto overflow-hidden"
            style={{
              background: 'linear-gradient(135deg, #22D3EE 0%, #1E88FF 40%, #8B5CF6 80%, #EC4899 100%)',
              boxShadow: '0 0 60px rgba(34,211,238,0.5), 0 0 120px rgba(139,92,246,0.3)',
            }}
          >
            {/* Brillo en movimiento */}
            <div
              className="levelup-shine absolute inset-0 w-1/3"
              style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)' }}
            />
            <Star className="w-16 h-16 text-white fill-white drop-shadow-lg relative z-10" />
          </div>
        </div>

        {/* Etiqueta superior */}
        <div className="levelup-sub mb-3">
          <span className="text-white/50 text-xs font-bold uppercase tracking-[0.3em]">
            Nivel superado
          </span>
        </div>

        {/* Nivel: transición del viejo al nuevo */}
        <div className="levelup-text mb-4 relative flex items-center justify-center" style={{ perspective: '600px', height: '10rem' }}>
          {/* Nivel completado — sale girando */}
          <div
            className="level-exit absolute text-[7rem] md:text-[9rem] font-extrabold font-heading leading-none"
            style={{
              background: 'linear-gradient(90deg, #22D3EE 0%, #ffffff 45%, #EC4899 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              filter: 'drop-shadow(0 0 30px rgba(34,211,238,0.4))',
            }}
          >
            {completedLevel}
          </div>
          {/* Nivel siguiente — entra girando */}
          <div
            className="level-enter absolute text-[7rem] md:text-[9rem] font-extrabold font-heading leading-none"
            style={{
              background: 'linear-gradient(90deg, #FBBF24 0%, #ffffff 45%, #8B5CF6 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              filter: 'drop-shadow(0 0 30px rgba(139,92,246,0.5))',
            }}
          >
            {nextLevel}
          </div>
        </div>

        {/* Mensaje */}
        <div className="levelup-sub mb-8 space-y-2">
          <h2 className="text-2xl md:text-3xl font-extrabold text-white font-heading">
            ¡Lo lograste!
          </h2>
          <p className="text-white/60 text-sm md:text-base max-w-sm leading-relaxed">
            Completaste el módulo {completedLevel} con éxito.<br />
            Tu próximo reto ya está esperándote.
          </p>
        </div>

        {/* Card siguiente nivel */}
        <div className="levelup-btn w-full max-w-xs">
          <div
            className="rounded-3xl p-5 mb-4 text-left"
            style={{
              background: 'rgba(255,255,255,0.10)',
              border: '1px solid rgba(255,255,255,0.20)',
              backdropFilter: 'blur(12px)',
            }}
          >
            <p className="text-white/50 text-xs uppercase tracking-widest mb-1 font-semibold">
              Siguiente módulo
            </p>
            <p className="text-white text-2xl font-extrabold font-heading">{nextLevel}</p>
            <p className="text-white/50 text-xs mt-1">Nuevos temas · Más vocabulario · Mayor reto</p>
          </div>

          <button
            onClick={e => { e.stopPropagation(); onClose() }}
            className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl font-bold text-base
                       text-night bg-white hover:bg-white/90 active:scale-[0.97] transition-all shadow-xl"
          >
            ¡Comenzar {nextLevel}!
            <ChevronRight className="w-5 h-5" />
          </button>

          <p className="text-white/30 text-xs mt-4">Toca en cualquier lugar para cerrar</p>
        </div>
      </div>
    </>
  )
}
