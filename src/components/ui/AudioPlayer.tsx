import { useEffect, useRef, useState } from 'react'
import { Loader2, Play, Pause, Repeat } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { speak, speechSupported } from '../../lib/speech'
import type { AudioAccent, PlaybackSpeed } from '../../types'

interface AudioPlayerProps {
  /** Texto en inglés que se lee en voz alta. */
  text: string
  label?: string
  compact?: boolean
  /** Por defecto, el acento y la velocidad de Ajustes. */
  accent?: AudioAccent
  rate?: number
}

const SPEEDS: PlaybackSpeed[] = [0.75, 1, 1.25]

export default function AudioPlayer({ text, label, compact = false, accent, rate }: AudioPlayerProps) {
  const { settings } = useAuth()
  const [playing, setPlaying] = useState(false)
  const [loading, setLoading] = useState(false)
  const [speed, setSpeed] = useState<number>(rate ?? settings.defaultPlaybackSpeed)
  const [repeat, setRepeat] = useState(false)
  const stopRef = useRef<(() => void) | null>(null)
  const repeatRef = useRef(false)

  // Al salir de la página o cambiar de texto se calla.
  useEffect(() => () => stopRef.current?.(), [text])

  function play(atSpeed: number) {
    // `stopped` distingue "terminó de leer" (puede repetir) de "lo detuvieron".
    let stopped = false
    const stop = speak(text, {
      accent: accent ?? settings.audioAccent,
      rate: atSpeed,
      onStart: () => setLoading(false),
      onEnd: () => {
        setLoading(false)
        if (!stopped && repeatRef.current && stopRef.current) play(atSpeed)
        else setPlaying(false)
      },
    })
    stopRef.current = () => {
      stopped = true
      stopRef.current = null
      stop()
    }
    setPlaying(true)
    setLoading(true)
  }

  function toggle() {
    if (playing) stopRef.current?.()
    else play(speed)
  }

  function changeSpeed(next: number) {
    setSpeed(next)
    if (playing) {
      stopRef.current?.()
      play(next)
    }
  }

  if (!speechSupported) return null

  if (compact) {
    return (
      <button
        type="button"
        onClick={e => { e.stopPropagation(); toggle() }}
        className="inline-flex items-center gap-2 px-3 py-1.5 bg-ice text-glacier rounded-xl text-sm font-medium hover:bg-glacier/10 transition-colors"
        aria-label={`${loading ? 'Preparando audio' : playing ? 'Detener' : 'Escuchar'}${label ? ` (${label})` : ''}`}
      >
        {loading
          ? <Loader2 className="w-4 h-4 animate-spin" />
          : playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
        {label && <span>{label}</span>}
      </button>
    )
  }

  return (
    <div className="flex flex-col gap-3 bg-ice rounded-2xl p-4">
      {label && (
        <p className="text-sm text-night/70 font-medium">{label}</p>
      )}

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={toggle}
          className="flex items-center justify-center w-10 h-10 rounded-full bg-glacier text-white hover:bg-glacier/90 transition-colors shrink-0"
          aria-label={loading ? 'Preparando audio' : playing ? 'Detener' : 'Escuchar'}
        >
          {loading
            ? <Loader2 className="w-5 h-5 animate-spin" />
            : playing ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
        </button>

        {/* Speed selector */}
        <div className="flex items-center gap-1">
          {SPEEDS.map(s => (
            <button
              type="button"
              key={s}
              onClick={() => changeSpeed(s)}
              className={`px-2 py-1 rounded-lg text-xs font-semibold transition-colors ${
                speed === s
                  ? 'bg-glacier text-white'
                  : 'text-night/50 hover:text-night hover:bg-night/5'
              }`}
            >
              {s}x
            </button>
          ))}
        </div>

        {/* Repeat toggle */}
        <button
          type="button"
          onClick={() => {
            repeatRef.current = !repeat
            setRepeat(!repeat)
          }}
          className={`ml-auto flex items-center justify-center w-8 h-8 rounded-lg transition-colors ${
            repeat
              ? 'bg-glacier/10 text-glacier'
              : 'text-night/30 hover:text-night/60 hover:bg-night/5'
          }`}
          aria-label="Repetir"
          aria-pressed={repeat}
          title="Repetir"
        >
          <Repeat className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
