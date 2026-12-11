import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { CheckCircle2, Home, RotateCcw, XCircle, Zap } from 'lucide-react'
import { useToast } from '../../contexts/ToastContext'
import { useEnrollment } from '../../contexts/AuthContext'
import { saveGameRecord } from '../../services/games'
import type { GameId } from '../../types'

export function shuffle<T>(items: T[]): T[] {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

export const primaryButton =
  'w-full py-3 rounded-xl bg-glacier text-white font-semibold text-sm hover:bg-glacier/90 disabled:opacity-40 transition-colors focus:outline-none focus:ring-2 focus:ring-glacier/50'

export const card = 'bg-white rounded-2xl border border-ice p-5'

// ─── Carga de contenido ───────────────────────────────────────────────────────

/** Prepara el contenido de cada partida. `replay` pide contenido nuevo y empieza de cero. */
export function GameData<T>({ load, children }: {
  load: () => Promise<T>
  children: (data: T, replay: () => void) => ReactNode
}) {
  const [round, setRound] = useState(0)
  const [state, setState] = useState<{ round: number; data?: T; failed?: boolean }>({ round: -1 })
  const requests = useRef(new Map<number, Promise<T>>())

  useEffect(() => {
    let cancelled = false
    const request = requests.current.get(round) ?? load()
    requests.current.set(round, request)
    request
      .then(data => { if (!cancelled) setState({ round, data }) })
      .catch(err => {
        console.error(err)
        if (!cancelled) setState({ round, failed: true })
      })
    return () => { cancelled = true }
  }, [round]) // eslint-disable-line react-hooks/exhaustive-deps

  const replay = () => setRound(r => r + 1)

  if (state.round === round && state.failed) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center flex flex-col gap-4">
        <p className="text-night font-semibold">No pudimos preparar el juego</p>
        <p className="text-night/50 text-sm">Revisa tu conexión o inténtalo en un momento.</p>
        <button onClick={replay} className={primaryButton}>Reintentar</button>
      </div>
    )
  }
  if (state.round !== round || state.data === undefined) {
    return (
      <div className="flex flex-col items-center gap-4 py-24">
        <div className="w-10 h-10 rounded-full border-4 border-glacier border-t-transparent animate-spin" />
        <p className="text-night/50 text-sm">Preparando la partida…</p>
      </div>
    )
  }
  return <div key={round}>{children(state.data, replay)}</div>
}

// ─── Piezas comunes ───────────────────────────────────────────────────────────

export function GameFrame({ step, total, score, label = 'Ronda', children }: {
  step: number
  total: number
  score: number
  label?: string
  children: ReactNode
}) {
  return (
    <div className="max-w-md mx-auto px-4 py-6 flex flex-col gap-5">
      <div className="flex items-center justify-between text-sm text-night/50">
        <span>{label} {Math.min(step + 1, total)} de {total}</span>
        <span className="font-semibold text-glacier">{score} pts</span>
      </div>
      <div className="h-2 bg-ice rounded-full overflow-hidden">
        <div className="h-full gradient-glacier rounded-full transition-all" style={{ width: `${(step / total) * 100}%` }} />
      </div>
      {children}
    </div>
  )
}

export function Feedback({ ok, children }: { ok: boolean; children: ReactNode }) {
  const Icon = ok ? CheckCircle2 : XCircle
  return (
    <div role="status" className={`rounded-2xl p-4 flex items-start gap-3 text-sm ${ok ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'}`}>
      <Icon className="w-5 h-5 shrink-0" />
      <div>{children}</div>
    </div>
  )
}

/** Opciones de respuesta única; al elegir se marca la correcta. */
export function Choices({ options, correct, selected, onSelect }: {
  options: { value: string; label: string }[]
  correct: string
  selected: string | null
  onSelect: (value: string) => void
}) {
  return (
    <div className="grid gap-3 grid-cols-2">
      {options.map(({ value, label }) => {
        let style = 'bg-white border-ice text-night hover:bg-ice'
        if (selected !== null) {
          if (value === correct) style = 'bg-green-50 border-green-400 text-green-700'
          else if (value === selected) style = 'bg-red-50 border-red-400 text-red-600'
          else style = 'bg-white border-ice text-night/40'
        }
        return (
          <button
            key={value}
            onClick={() => onSelect(value)}
            disabled={selected !== null}
            className={`px-3 py-3.5 rounded-xl border-2 text-sm font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-glacier/50 ${style}`}
          >
            {label}
          </button>
        )
      })}
    </div>
  )
}

// ─── Resultado ────────────────────────────────────────────────────────────────

interface ResultScreenProps {
  gameName: string
  gameId: GameId
  score: number
  wordsFailed: string[]
  message?: string
  onPlayAgain: () => void
}

export function ResultScreen({ gameName, gameId, score, wordsFailed, message, onPlayAgain }: ResultScreenProps) {
  const navigate = useNavigate()
  const { showToast } = useToast()
  const { id: enrollmentId } = useEnrollment()
  const saved = useRef(false)

  useEffect(() => {
    if (saved.current) return
    saved.current = true
    saveGameRecord(enrollmentId, gameId, score, wordsFailed).catch(err => {
      console.error(err)
      showToast('No pudimos guardar tu puntaje', 'error')
    })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="max-w-md mx-auto px-4 py-8 w-full">
      <div className="bg-white rounded-2xl border border-ice overflow-hidden shadow-sm">
        <div className="gradient-aurora p-6 text-center">
          <div className="text-4xl mb-2">🎮</div>
          <h2 className="font-heading font-bold text-white text-xl">{gameName}</h2>
          <p className="text-white/70 text-sm">{message ?? 'Resultado'}</p>
        </div>

        <div className="p-6 flex flex-col gap-4">
          <div className="text-center">
            <p className="text-5xl font-heading font-bold text-gradient-glacier">{score}</p>
            <p className="text-night/50 text-sm mt-1">puntos</p>
          </div>

          <div className="flex items-center justify-center gap-2 bg-ice rounded-xl py-3">
            <Zap className="w-4 h-4 text-glacier" />
            <span className="font-semibold text-glacier text-sm">+{Math.floor(score / 10)} XP</span>
          </div>

          {wordsFailed.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-night/50 uppercase tracking-wide mb-2">Para repasar</p>
              <div className="flex flex-wrap gap-2">
                {wordsFailed.map(w => (
                  <span key={w} className="text-xs bg-error/10 text-red-600 rounded-full px-3 py-1">{w}</span>
                ))}
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button onClick={onPlayAgain} className={`${primaryButton} flex items-center justify-center gap-2`}>
              <RotateCcw className="w-4 h-4" />
              Jugar otra vez
            </button>
            <button
              onClick={() => navigate('/juegos')}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-ice text-night font-semibold text-sm hover:bg-snow transition-colors focus:outline-none focus:ring-2 focus:ring-glacier/50"
            >
              <Home className="w-4 h-4" />
              Volver
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
