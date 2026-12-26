import { useMemo, useState } from 'react'
import { CheckCircle2, XCircle, Volume2, RotateCcw } from 'lucide-react'
import { isCorrectAnswer } from '../../lib/grading'
import { speak } from '../../lib/speech'
import { useAuth } from '../../contexts/AuthContext'
import type { LessonExercise } from '../../services/extraLessons'

// Ejercicios interactivos que comparten las lecciones extra y los juegos.

export function shuffle<T>(items: T[]): T[] {
  const a = [...items]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

const PAIR_COLORS = [
  'bg-sky-100 border-sky-300 text-sky-800',
  'bg-violet-100 border-violet-300 text-violet-800',
  'bg-amber-100 border-amber-300 text-amber-800',
  'bg-emerald-100 border-emerald-300 text-emerald-800',
  'bg-pink-100 border-pink-300 text-pink-800',
  'bg-cyan-100 border-cyan-300 text-cyan-800',
  'bg-lime-100 border-lime-300 text-lime-800',
  'bg-orange-100 border-orange-300 text-orange-800',
]

// ─── Unir parejas ─────────────────────────────────────────────────────────────

export function MatchBoard({
  pairs,
  onFinish,
  leftLabel,
  rightLabel,
}: {
  pairs: [string, string][]
  onFinish: (mistakes: number) => void
  leftLabel?: string
  rightLabel?: string
}) {
  const left = useMemo(() => shuffle(pairs.map((p, i) => ({ text: p[0], pair: i }))), [pairs])
  const right = useMemo(() => shuffle(pairs.map((p, i) => ({ text: p[1], pair: i }))), [pairs])
  const [selected, setSelected] = useState<number | null>(null)
  // Las respuestas pueden repetirse ("an" para varias palabras): se guarda qué
  // botón de cada lado quedó unido y con qué color.
  const [matchedLeft, setMatchedLeft] = useState<number[]>([])
  const [matchedRight, setMatchedRight] = useState<number[]>([])
  const [wrong, setWrong] = useState<number | null>(null)
  const [mistakes, setMistakes] = useState(0)

  function pick(pair: number) {
    if (selected === null || matchedRight.includes(pair)) return
    if (pairs[pair][1] === pairs[selected][1]) {
      const next = [...matchedLeft, selected]
      setMatchedLeft(next)
      setMatchedRight(r => [...r, pair])
      setSelected(null)
      if (next.length === pairs.length) onFinish(mistakes)
    } else {
      setMistakes(m => m + 1)
      setWrong(pair)
      setTimeout(() => setWrong(null), 500)
    }
  }

  const colorAt = (k: number) => PAIR_COLORS[k % PAIR_COLORS.length]

  return (
    <div className="grid grid-cols-2 gap-3">
      <div className="flex flex-col gap-2">
        {leftLabel && <p className="text-xs font-semibold text-night/40 uppercase tracking-wide">{leftLabel}</p>}
        {left.map(item => {
          const k = matchedLeft.indexOf(item.pair)
          const done = k >= 0
          return (
            <button
              key={item.pair}
              disabled={done}
              onClick={() => setSelected(item.pair)}
              className={`text-left px-3 py-2.5 rounded-xl border-2 text-sm font-medium transition-colors ${
                done ? colorAt(k) : selected === item.pair ? 'border-glacier bg-glacier/10 text-glacier' : 'border-ice bg-white text-night hover:border-glacier/40'
              }`}
            >
              {item.text}
            </button>
          )
        })}
      </div>
      <div className="flex flex-col gap-2">
        {rightLabel && <p className="text-xs font-semibold text-night/40 uppercase tracking-wide">{rightLabel}</p>}
        {right.map(item => {
          const k = matchedRight.indexOf(item.pair)
          const done = k >= 0
          const color = (_: number) => colorAt(k)
          return (
            <button
              key={item.pair}
              disabled={done || selected === null}
              onClick={() => pick(item.pair)}
              className={`text-left px-3 py-2.5 rounded-xl border-2 text-sm transition-colors ${
                done
                  ? color(item.pair)
                  : wrong === item.pair
                    ? 'border-red-400 bg-red-50 text-red-600'
                    : selected === null
                      ? 'border-ice bg-white text-night/60'
                      : 'border-ice bg-white text-night hover:border-glacier/40'
              }`}
            >
              {item.text}
            </button>
          )
        })}
      </div>
    </div>
  )
}

// ─── Ordenar palabras ─────────────────────────────────────────────────────────

const normalizeWord = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}']/gu, '')

export function OrderBoard({ words, onFinish }: { words: string[]; onFinish: (correct: boolean, built: string) => void }) {
  const chips = useMemo(() => {
    let s = shuffle(words.map((w, i) => ({ w, i })))
    // Que no salga ya ordenada.
    if (words.length > 2 && s.every((c, k) => c.i === k)) s = [...s.slice(1), s[0]]
    return s
  }, [words])
  const [picked, setPicked] = useState<number[]>([])
  const [checked, setChecked] = useState(false)
  const built = picked.map(k => chips[k].w)
  const correct = built.map(normalizeWord).join(' ') === words.map(normalizeWord).join(' ')

  return (
    <div className="flex flex-col gap-3">
      <div className={`min-h-14 rounded-xl border-2 border-dashed px-3 py-2.5 flex flex-wrap gap-2 ${
        checked ? (correct ? 'border-green-400 bg-green-50' : 'border-red-300 bg-red-50') : 'border-ice bg-snow'
      }`}>
        {picked.length === 0 && <span className="text-sm text-night/30">Toca las palabras en orden…</span>}
        {picked.map((k, pos) => (
          <button
            key={k}
            disabled={checked}
            onClick={() => setPicked(p => p.filter((_, i) => i !== pos))}
            className="px-3 py-1.5 rounded-lg bg-glacier text-white text-sm font-medium"
          >
            {chips[k].w}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {chips.map((c, k) => (
          <button
            key={k}
            disabled={checked || picked.includes(k)}
            onClick={() => setPicked(p => [...p, k])}
            className={`px-3 py-1.5 rounded-lg border text-sm font-medium transition-opacity ${
              picked.includes(k) ? 'opacity-25 border-ice' : 'border-glacier/30 bg-white text-night hover:bg-glacier/5'
            }`}
          >
            {c.w}
          </button>
        ))}
      </div>
      {!checked && (
        <div className="flex gap-2">
          <button
            onClick={() => setPicked([])}
            disabled={picked.length === 0}
            className="px-3 py-2 rounded-xl border border-ice text-night/60 text-sm disabled:opacity-40 flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Borrar
          </button>
          <button
            onClick={() => { setChecked(true); onFinish(correct, built.join(' ')) }}
            disabled={picked.length !== words.length}
            className="flex-1 py-2 rounded-xl bg-glacier text-white text-sm font-semibold disabled:opacity-40"
          >
            Comprobar
          </button>
        </div>
      )}
      {checked && !correct && <p className="text-sm text-green-700"><span className="font-semibold">Orden correcto:</span> {words.join(' ')}</p>}
    </div>
  )
}

// ─── Escuchar ─────────────────────────────────────────────────────────────────

export function ListenButton({ text, label = 'Escuchar', slow = false }: { text: string; label?: string; slow?: boolean }) {
  const { settings } = useAuth()
  const [playing, setPlaying] = useState(false)
  return (
    <button
      onClick={() => {
        setPlaying(true)
        speak(text, { accent: settings.audioAccent, rate: slow ? 0.8 : settings.defaultPlaybackSpeed, onEnd: () => setPlaying(false) })
      }}
      className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors ${playing ? 'bg-glacier/20 text-glacier' : 'bg-glacier text-white hover:bg-glacier/90'}`}
    >
      <Volume2 className="w-4 h-4" /> {playing ? 'Reproduciendo…' : label}
    </button>
  )
}

// ─── Un ejercicio de lección ──────────────────────────────────────────────────

export function TextAnswer({ onSubmit, placeholder = 'Escribe tu respuesta…', disabled }: { onSubmit: (v: string) => void; placeholder?: string; disabled?: boolean }) {
  const [val, setVal] = useState('')
  return (
    <div className="flex gap-2">
      <input
        value={val}
        disabled={disabled}
        onChange={e => setVal(e.target.value)}
        onKeyDown={e => { if (e.key === 'Enter' && val.trim()) onSubmit(val.trim()) }}
        placeholder={placeholder}
        className="flex-1 min-w-0 px-3 py-2.5 rounded-xl border border-ice text-sm outline-none focus:border-glacier focus:ring-1 focus:ring-glacier/30 disabled:bg-snow"
      />
      {!disabled && (
        <button
          onClick={() => val.trim() && onSubmit(val.trim())}
          disabled={!val.trim()}
          className="px-4 py-2.5 rounded-xl bg-glacier text-white text-sm font-semibold disabled:opacity-40"
        >
          OK
        </button>
      )}
    </div>
  )
}

const accepted = (answers: string[], value: string) => answers.some(a => isCorrectAnswer({ correctAnswer: a }, value))

/** Muestra un ejercicio y avisa si se acertó. La explicación aparece al responder. */
export function ExerciseView({ ex, onAnswered }: { ex: LessonExercise; onAnswered: (correct: boolean) => void }) {
  const [result, setResult] = useState<{ correct: boolean; given?: string } | null>(null)

  function finish(correct: boolean, given?: string) {
    if (result) return
    setResult({ correct, given })
    onAnswered(correct)
  }

  const explanation = 'explanation' in ex ? ex.explanation : undefined

  return (
    <div className="flex flex-col gap-4">
      <p className="text-night font-semibold leading-relaxed">{ex.prompt}</p>

      {ex.type === 'choice' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {ex.options.map(opt => {
            const isAnswer = opt === ex.answer
            const chosen = result?.given === opt
            let cls = 'border-ice bg-white text-night hover:border-glacier/40 hover:bg-glacier/5'
            if (result) cls = isAnswer ? 'border-green-400 bg-green-50 text-green-700 font-semibold' : chosen ? 'border-red-400 bg-red-50 text-red-600' : 'border-ice bg-white text-night/40'
            return (
              <button key={opt} disabled={!!result} onClick={() => finish(isAnswer, opt)} className={`px-3 py-2.5 rounded-xl border-2 text-sm text-left transition-colors ${cls}`}>
                {opt}
              </button>
            )
          })}
        </div>
      )}

      {ex.type === 'fill' && (
        <>
          <TextAnswer disabled={!!result} onSubmit={v => finish(accepted(ex.answers, v), v)} />
          {result && !result.correct && <p className="text-sm text-green-700">Respuesta correcta: <span className="font-semibold">{ex.answers[0]}</span></p>}
        </>
      )}

      {ex.type === 'listen' && (
        <>
          <div className="flex flex-wrap gap-2">
            <ListenButton text={ex.say} />
            <ListenButton text={ex.say} label="Más lento" slow />
          </div>
          <TextAnswer disabled={!!result} onSubmit={v => finish(accepted(ex.answers, v), v)} />
          {result && (
            <p className="text-sm text-night/60">
              Se dijo: <span className="italic">"{ex.say}"</span>
              {!result.correct && <> · Respuesta: <span className="font-semibold text-green-700">{ex.answers[0]}</span></>}
            </p>
          )}
        </>
      )}

      {ex.type === 'match' && (
        <MatchBoard pairs={ex.pairs} onFinish={mistakes => finish(mistakes <= 1)} />
      )}

      {ex.type === 'order' && <OrderBoard words={ex.words} onFinish={(ok, built) => finish(ok, built)} />}

      {result && (
        <div className={`flex gap-2 rounded-xl px-3.5 py-3 text-sm ${result.correct ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-700'}`}>
          {result.correct ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" /> : <XCircle className="w-4 h-4 shrink-0 mt-0.5" />}
          <p>
            <span className="font-semibold">{result.correct ? '¡Correcto! ' : ex.type === 'match' ? 'Lo lograste, pero con varios errores. ' : 'No exactamente. '}</span>
            {explanation}
          </p>
        </div>
      )}
    </div>
  )
}
