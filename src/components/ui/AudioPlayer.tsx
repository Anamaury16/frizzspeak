import { useState } from 'react'
import { Play, Pause, Repeat } from 'lucide-react'

type Speed = 0.75 | 1 | 1.25

interface AudioPlayerProps {
  audioUrl: string
  label?: string
  compact?: boolean
}

export default function AudioPlayer({ label, compact = false }: AudioPlayerProps) {
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed]     = useState<Speed>(1)
  const [repeat, setRepeat]   = useState(false)

  const speeds: Speed[] = [0.75, 1, 1.25]

  if (compact) {
    return (
      <button
        onClick={() => setPlaying(v => !v)}
        className="inline-flex items-center gap-2 px-3 py-1.5 bg-ice text-glacier rounded-xl text-sm font-medium hover:bg-glacier/10 transition-colors"
        aria-label={playing ? 'Pausar' : 'Reproducir'}
      >
        {playing
          ? <Pause className="w-4 h-4" />
          : <Play  className="w-4 h-4" />}
        {label && <span>{label}</span>}
      </button>
    )
  }

  return (
    <div className="flex flex-col gap-3 bg-ice rounded-2xl p-4">
      {label && (
        <p className="text-sm text-night/70 font-medium">{label}</p>
      )}

      {/* Progress bar (static mock) */}
      <div className="h-1.5 bg-night/10 rounded-full overflow-hidden">
        <div className="h-full w-0 bg-glacier rounded-full" />
      </div>

      {/* Controls row */}
      <div className="flex items-center gap-3">

        {/* Play / Pause */}
        <button
          onClick={() => setPlaying(v => !v)}
          className="flex items-center justify-center w-10 h-10 rounded-full bg-glacier text-white hover:bg-glacier/90 transition-colors shrink-0"
          aria-label={playing ? 'Pausar' : 'Reproducir'}
        >
          {playing
            ? <Pause className="w-5 h-5" />
            : <Play  className="w-5 h-5 ml-0.5" />}
        </button>

        {/* Speed selector */}
        <div className="flex items-center gap-1">
          {speeds.map(s => (
            <button
              key={s}
              onClick={() => setSpeed(s)}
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
          onClick={() => setRepeat(v => !v)}
          className={`ml-auto flex items-center justify-center w-8 h-8 rounded-lg transition-colors ${
            repeat
              ? 'bg-glacier/10 text-glacier'
              : 'text-night/30 hover:text-night/60 hover:bg-night/5'
          }`}
          aria-label="Repetir"
          title="Repetir"
        >
          <Repeat className="w-4 h-4" />
        </button>

      </div>
    </div>
  )
}
