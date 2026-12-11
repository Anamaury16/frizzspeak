import { useState, useEffect, useRef, useCallback, type ComponentType } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, Trophy, CheckCircle2, XCircle, Timer } from 'lucide-react'
import { allGames } from '../../services/games/mockData'
import type { GameId, Word } from '../../types'
import { BossBattle, CollocationMatch, ErrorDetective, EscapeRoom, StoryOrder } from './AiGames'
import { Hangman, ListeningBingo, SentenceBuilder, StressHunter, useWordPool } from './WordGames'
import { GameData, ResultScreen, shuffle } from './shared'

// ─── Wordle data ─────────────────────────────────────────────────────────────

const WORDLE_WORDS = [
  'HOUSE', 'WATER', 'BREAD', 'GREEN', 'HAPPY', 'MUSIC', 'NIGHT', 'PHONE', 'TABLE', 'CHAIR',
  'TRAIN', 'BEACH', 'FRUIT', 'APPLE', 'HEART', 'LIGHT', 'MONEY', 'MONTH', 'PAPER', 'PARTY',
  'PLANT', 'RIVER', 'SMILE', 'SPORT', 'STORY', 'SUGAR', 'SWEET', 'TODAY', 'WOMAN', 'WORLD',
  'WRITE', 'YOUNG', 'CLEAN', 'DRINK', 'EARLY', 'LEARN', 'LUNCH', 'SLEEP', 'SPEAK', 'THINK',
]
const WORDLE_MAX_ATTEMPTS = 6
type LetterState = 'correct' | 'present' | 'absent' | 'empty'

// ─── Phrasal Verb Builder data ────────────────────────────────────────────────

const PHRASAL_VERBS = [
  { verb: 'GET', correct: 'UP', meaning: 'levantarse', options: ['UP', 'DOWN', 'OVER', 'IN'] },
  { verb: 'GIVE', correct: 'UP', meaning: 'rendirse', options: ['IN', 'UP', 'OFF', 'AWAY'] },
  { verb: 'TURN', correct: 'ON', meaning: 'encender', options: ['ON', 'OFF', 'UP', 'INTO'] },
  { verb: 'TURN', correct: 'OFF', meaning: 'apagar', options: ['ON', 'OFF', 'UP', 'INTO'] },
  { verb: 'LOOK', correct: 'FOR', meaning: 'buscar', options: ['AT', 'FOR', 'AFTER', 'UP'] },
  { verb: 'LOOK', correct: 'AFTER', meaning: 'cuidar de alguien', options: ['AT', 'FOR', 'AFTER', 'UP'] },
  { verb: 'FIND', correct: 'OUT', meaning: 'averiguar', options: ['OUT', 'UP', 'OFF', 'DOWN'] },
  { verb: 'PUT', correct: 'ON', meaning: 'ponerse ropa', options: ['ON', 'OFF', 'OUT', 'AWAY'] },
  { verb: 'TAKE', correct: 'OFF', meaning: 'quitarse ropa o despegar', options: ['ON', 'OFF', 'OUT', 'AFTER'] },
  { verb: 'SIT', correct: 'DOWN', meaning: 'sentarse', options: ['UP', 'DOWN', 'OFF', 'OVER'] },
  { verb: 'RUN', correct: 'OUT OF', meaning: 'quedarse sin algo', options: ['OUT OF', 'INTO', 'OVER', 'AWAY'] },
  { verb: 'PICK', correct: 'UP', meaning: 'recoger', options: ['UP', 'ON', 'IN', 'OVER'] },
]
const PHRASAL_ROUNDS = 6

// ─── Word Rush ────────────────────────────────────────────────────────────────

/** "adiós / hasta luego" acepta cualquiera de las dos; las tildes no cuentan. */
function matchesTranslation(answer: string, translation: string): boolean {
  const clean = (t: string) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f¿?¡!.]/g, '').replace(/\(.*?\)/g, '').replace(/\s+/g, ' ').trim()
  return [translation, ...translation.split(/[/,;]/)].some(t => clean(t) !== '' && clean(t) === clean(answer))
}

function WordRush() {
  const load = useWordPool()
  return <GameData load={load}>{words => <WordRushGame words={words} />}</GameData>
}

function WordRushGame({ words }: { words: Word[] }) {
  const DURATION = 60
  const [phase, setPhase] = useState<'idle' | 'playing' | 'result'>('idle')
  const [timeLeft, setTimeLeft] = useState(DURATION)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answer, setAnswer] = useState('')
  const [score, setScore] = useState(0)
  const [wordsFailed, setWordsFailed] = useState<string[]>([])
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null)
  const [shuffled, setShuffled] = useState(words)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const endGame = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current)
    setPhase('result')
  }, [])

  useEffect(() => {
    if (phase === 'playing') {
      timerRef.current = setInterval(() => {
        setTimeLeft(t => {
          if (t <= 1) { endGame(); return 0 }
          return t - 1
        })
      }, 1000)
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [phase, endGame])

  function startGame() {
    const s = shuffle(words)
    setShuffled(s)
    setCurrentIndex(0)
    setScore(0)
    setWordsFailed([])
    setTimeLeft(DURATION)
    setAnswer('')
    setFeedback(null)
    setPhase('playing')
    setTimeout(() => inputRef.current?.focus(), 100)
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (phase !== 'playing') return
    const word = shuffled[currentIndex % shuffled.length]
    const isCorrect = matchesTranslation(answer, word.translation)
    if (isCorrect) {
      setScore(s => s + 10)
      setFeedback('correct')
    } else {
      setScore(s => Math.max(0, s - 5))
      setWordsFailed(prev => prev.includes(word.word) ? prev : [...prev, word.word])
      setFeedback('wrong')
    }
    setAnswer('')
    setTimeout(() => {
      setFeedback(null)
      setCurrentIndex(i => i + 1)
      inputRef.current?.focus()
    }, 600)
  }

  if (phase === 'result') {
    return (
      <ResultScreen
        gameName="Word Rush"
        gameId="word_rush"
        score={score}
        wordsFailed={wordsFailed}
        onPlayAgain={startGame}
      />
    )
  }

  if (phase === 'idle') {
    return (
      <div className="max-w-md mx-auto px-4 py-8 flex flex-col gap-4">
        <div className="bg-ice rounded-2xl p-5">
          <h3 className="font-heading font-semibold text-night mb-2">¿Cómo jugar?</h3>
          <ul className="text-sm text-night/70 space-y-1.5">
            <li>• Se muestra una palabra en inglés</li>
            <li>• Escribe la traducción al español lo más rápido posible</li>
            <li>• Correcto: +10 puntos · Incorrecto: -5 puntos</li>
            <li>• Tienes 60 segundos</li>
          </ul>
        </div>
        <button
          onClick={startGame}
          className="w-full py-4 gradient-glacier rounded-xl text-white font-heading font-bold text-lg hover:opacity-90 transition focus:outline-none focus:ring-2 focus:ring-glacier/50"
        >
          ¡Jugar!
        </button>
      </div>
    )
  }

  const word = shuffled[currentIndex % shuffled.length]
  const timerPct = (timeLeft / DURATION) * 100

  return (
    <div className="max-w-md mx-auto px-4 py-8 flex flex-col gap-5">
      {/* Timer + score */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-night font-semibold">
          <Timer className="w-4 h-4 text-glacier" />
          <span className={timeLeft <= 10 ? 'text-red-500 font-bold' : ''}>{timeLeft}s</span>
        </div>
        <div className="flex items-center gap-1 text-glacier font-bold">
          <Trophy className="w-4 h-4" />
          {score} pts
        </div>
      </div>

      {/* Timer bar */}
      <div className="h-2 bg-ice rounded-full overflow-hidden">
        <div
          className="h-full transition-all duration-1000 rounded-full"
          style={{
            width: `${timerPct}%`,
            background: timerPct > 30 ? '#1E88FF' : '#EF4444',
          }}
        />
      </div>

      {/* Card */}
      <div className={`rounded-2xl p-8 text-center transition-colors ${
        feedback === 'correct' ? 'bg-emerald-50 border-2 border-emerald-300'
          : feedback === 'wrong' ? 'bg-red-50 border-2 border-red-300'
          : 'gradient-glacier'
      }`}>
        {feedback === 'correct' && <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />}
        {feedback === 'wrong' && <XCircle className="w-8 h-8 text-red-500 mx-auto mb-2" />}
        {!feedback && (
          <p className="font-heading font-bold text-white text-4xl">{word.word}</p>
        )}
        {feedback === 'correct' && (
          <p className="font-heading font-bold text-emerald-700 text-2xl">¡Correcto!</p>
        )}
        {feedback === 'wrong' && (
          <p className="text-red-600 text-sm">La respuesta era: <strong>{word.translation}</strong></p>
        )}
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          ref={inputRef}
          value={answer}
          onChange={e => setAnswer(e.target.value)}
          disabled={!!feedback}
          placeholder="Traduce al español..."
          className="flex-1 px-4 py-3 rounded-xl border border-ice bg-white text-night placeholder-night/30 focus:outline-none focus:ring-2 focus:ring-glacier/50"
        />
        <button
          type="submit"
          disabled={!answer.trim() || !!feedback}
          className="px-5 py-3 rounded-xl bg-glacier text-white font-semibold text-sm hover:bg-glacier/90 disabled:opacity-40 transition focus:outline-none focus:ring-2 focus:ring-glacier/50"
        >
          OK
        </button>
      </form>
    </div>
  )
}

// ─── Wordle ───────────────────────────────────────────────────────────────────

const QWERTY_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', '⌫'],
]

function evaluateGuess(guess: string, target: string): LetterState[] {
  const result: LetterState[] = Array(5).fill('absent')
  const targetArr = target.split('')
  const guessArr = guess.split('')
  const used = Array(5).fill(false)

  // First pass: correct
  guessArr.forEach((l, i) => {
    if (l === targetArr[i]) { result[i] = 'correct'; used[i] = true }
  })
  // Second pass: present
  guessArr.forEach((l, i) => {
    if (result[i] === 'correct') return
    const j = targetArr.findIndex((t, ti) => t === l && !used[ti])
    if (j !== -1) { result[i] = 'present'; used[j] = true }
  })
  return result
}

const TILE_COLORS: Record<LetterState, string> = {
  correct: 'bg-emerald-500 border-emerald-500 text-white',
  present: 'bg-amber-400 border-amber-400 text-white',
  absent: 'bg-night/70 border-night/70 text-white',
  empty: 'bg-white border-ice text-night',
}

function WordleGame() {
  const [target, setTarget] = useState(() => shuffle(WORDLE_WORDS)[0])
  const [guesses, setGuesses] = useState<string[]>([])
  const [evaluations, setEvaluations] = useState<LetterState[][]>([])
  const [current, setCurrent] = useState('')
  const [phase, setPhase] = useState<'playing' | 'won' | 'lost'>('playing')
  const [letterStates, setLetterStates] = useState<Record<string, LetterState>>({})

  const rows = WORDLE_MAX_ATTEMPTS

  function submitGuess() {
    if (current.length !== 5 || phase !== 'playing') return
    const eval_ = evaluateGuess(current, target)
    const newGuesses = [...guesses, current]
    const newEvals = [...evaluations, eval_]
    setGuesses(newGuesses)
    setEvaluations(newEvals)

    // Update letter states
    const newLS = { ...letterStates }
    current.split('').forEach((l, i) => {
      const s = eval_[i]
      const existing = newLS[l]
      if (!existing || (s === 'correct') || (s === 'present' && existing === 'absent')) {
        newLS[l] = s
      }
    })
    setLetterStates(newLS)
    setCurrent('')

    if (current === target) setPhase('won')
    else if (newGuesses.length >= rows) setPhase('lost')
  }

  function handleKey(key: string) {
    if (phase !== 'playing') return
    if (key === 'ENTER') { submitGuess(); return }
    if (key === '⌫' || key === 'BACKSPACE') { setCurrent(c => c.slice(0, -1)); return }
    if (/^[A-Z]$/.test(key) && current.length < 5) setCurrent(c => c + key)
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const k = e.key.toUpperCase()
      if (k === 'ENTER') handleKey('ENTER')
      else if (k === 'BACKSPACE') handleKey('⌫')
      else if (/^[A-Z]$/.test(k)) handleKey(k)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const score = phase === 'won' ? Math.max(10, 100 - (guesses.length - 1) * 15) : 0

  if (phase !== 'playing') {
    return (
      <div className="flex flex-col items-center gap-4 px-4 py-6">
        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${
          phase === 'won' ? 'bg-emerald-100' : 'bg-red-100'
        }`}>
          {phase === 'won'
            ? <CheckCircle2 className="w-8 h-8 text-emerald-600" />
            : <XCircle className="w-8 h-8 text-red-500" />}
        </div>
        <div className="text-center">
          <p className="font-heading font-bold text-xl text-night">
            {phase === 'won' ? '¡Lo lograste!' : '¡Casi lo tienes!'}
          </p>
          <p className="text-night/50 text-sm">
            La palabra era: <strong className="text-glacier">{target}</strong>
          </p>
        </div>
        <ResultScreen
          gameName="Wordle"
          gameId="wordle"
          score={score}
          wordsFailed={phase === 'lost' ? [target.toLowerCase()] : []}
          onPlayAgain={() => {
            setTarget(shuffle(WORDLE_WORDS.filter(w => w !== target))[0])
            setGuesses([]); setEvaluations([]); setCurrent('')
            setPhase('playing'); setLetterStates({})
          }}
        />
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center gap-5 px-4 py-6">
      {/* Legend */}
      <div className="flex items-center gap-4 text-xs text-night/60">
        <span className="flex items-center gap-1.5">
          <span className="w-4 h-4 rounded bg-emerald-500 inline-block" /> Correcto
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-4 h-4 rounded bg-amber-400 inline-block" /> Existe
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-4 h-4 rounded bg-night/70 inline-block" /> No existe
        </span>
      </div>

      {/* Grid */}
      <div className="flex flex-col gap-1.5">
        {Array.from({ length: rows }).map((_, ri) => {
          const guess = guesses[ri] ?? (ri === guesses.length ? current : '')
          const eval_ = evaluations[ri]
          return (
            <div key={ri} className="flex gap-1.5">
              {Array.from({ length: 5 }).map((_, ci) => {
                const letter = guess[ci] ?? ''
                const state: LetterState = eval_ ? eval_[ci] : 'empty'
                return (
                  <div
                    key={ci}
                    className={`w-12 h-12 rounded-lg border-2 flex items-center justify-center font-heading font-bold text-lg transition-colors ${TILE_COLORS[state]}`}
                  >
                    {letter}
                  </div>
                )
              })}
            </div>
          )
        })}
      </div>

      {/* Keyboard */}
      <div className="flex flex-col gap-1.5 w-full max-w-xs">
        {QWERTY_ROWS.map((row, ri) => (
          <div key={ri} className="flex justify-center gap-1">
            {row.map(key => {
              const state = letterStates[key]
              const isWide = key === 'ENTER' || key === '⌫'
              return (
                <button
                  key={key}
                  onClick={() => handleKey(key)}
                  className={`${isWide ? 'px-2 text-xs' : 'w-8'} h-10 rounded font-semibold text-sm transition-colors focus:outline-none ${
                    state === 'correct' ? 'bg-emerald-500 text-white'
                    : state === 'present' ? 'bg-amber-400 text-white'
                    : state === 'absent' ? 'bg-night/70 text-white'
                    : 'bg-ice text-night hover:bg-glacier/20'
                  }`}
                >
                  {key}
                </button>
              )
            })}
          </div>
        ))}
      </div>

      {/* Submit hint */}
      {current.length === 5 && (
        <p className="text-xs text-night/40">Presiona ENTER para enviar</p>
      )}
    </div>
  )
}

// ─── Phrasal Verb Builder ─────────────────────────────────────────────────────

function PhrasalVerbBuilder() {
  const [rounds, setRounds] = useState(() => shuffle(PHRASAL_VERBS).slice(0, PHRASAL_ROUNDS))
  const [failed, setFailed] = useState<string[]>([])
  const [index, setIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [selected, setSelected] = useState<string | null>(null)
  const [phase, setPhase] = useState<'playing' | 'result'>('playing')

  function handleChoice(option: string) {
    if (selected) return
    setSelected(option)
    const isCorrect = option === rounds[index].correct
    if (isCorrect) setScore(s => s + 15)
    else setFailed(f => [...f, `${rounds[index].verb} ${rounds[index].correct}`.toLowerCase()])
    setTimeout(() => {
      if (index + 1 >= rounds.length) {
        setPhase('result')
      } else {
        setIndex(i => i + 1)
        setSelected(null)
      }
    }, 900)
  }

  if (phase === 'result') {
    return (
      <ResultScreen
        gameName="Phrasal Verb Builder"
        gameId="phrasal_verb_builder"
        score={score}
        wordsFailed={failed}
        onPlayAgain={() => {
          setRounds(shuffle(PHRASAL_VERBS).slice(0, PHRASAL_ROUNDS)); setFailed([])
          setIndex(0); setScore(0); setSelected(null); setPhase('playing')
        }}
      />
    )
  }

  const current = rounds[index]

  return (
    <div className="max-w-md mx-auto px-4 py-8 flex flex-col gap-6">
      {/* Progress */}
      <div className="flex items-center justify-between text-sm text-night/50">
        <span>Phrasal verb {index + 1} de {rounds.length}</span>
        <span className="font-semibold text-glacier">{score} pts</span>
      </div>
      <div className="h-2 bg-ice rounded-full overflow-hidden">
        <div
          className="h-full gradient-glacier rounded-full transition-all"
          style={{ width: `${((index) / rounds.length) * 100}%` }}
        />
      </div>

      {/* Card */}
      <div className="gradient-aurora rounded-2xl p-8 text-center">
        <p className="text-white/70 text-sm mb-2">Completa: «{current.meaning}»</p>
        <p className="font-heading font-bold text-white text-4xl">{current.verb} ___</p>
      </div>

      {/* Options */}
      <div className="grid grid-cols-2 gap-3">
        {current.options.map(opt => {
          const isSelected = selected === opt
          const isCorrect = opt === current.correct
          let cls = 'bg-white border border-ice text-night hover:bg-ice'
          if (isSelected && isCorrect) cls = 'bg-emerald-500 border-emerald-500 text-white'
          else if (isSelected && !isCorrect) cls = 'bg-red-100 border-red-300 text-red-700'
          else if (selected && isCorrect) cls = 'bg-emerald-100 border-emerald-300 text-emerald-700'

          return (
            <button
              key={opt}
              onClick={() => handleChoice(opt)}
              disabled={!!selected}
              className={`py-4 rounded-xl font-heading font-bold text-lg transition-colors focus:outline-none focus:ring-2 focus:ring-glacier/50 ${cls}`}
            >
              {opt}
            </button>
          )
        })}
      </div>
    </div>
  )
}

// ─── Game meta ────────────────────────────────────────────────────────────────

const GAMES: Record<GameId, ComponentType> = {
  word_rush: WordRush,
  wordle: WordleGame,
  phrasal_verb_builder: PhrasalVerbBuilder,
  listening_bingo: ListeningBingo,
  hangman: Hangman,
  error_detective: ErrorDetective,
  story_order: StoryOrder,
  sentence_builder: SentenceBuilder,
  escape_room: EscapeRoom,
  stress_hunter: StressHunter,
  collocation_match: CollocationMatch,
  boss_battle: BossBattle,
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function JuegoPage() {
  const { juego } = useParams<{ juego: string }>()
  const navigate = useNavigate()
  const meta = allGames.find(g => g.id === juego)

  const Game = meta && GAMES[meta.id]

  if (!meta || !Game) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <p className="text-night/50 text-lg mb-4">Juego no encontrado.</p>
        <Link
          to="/juegos"
          className="text-glacier font-semibold hover:underline"
        >
          ← Volver a juegos
        </Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-snow pb-24">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-white/90 border-b border-ice backdrop-blur-sm">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center gap-3">
          <button
            onClick={() => navigate('/juegos')}
            className="flex items-center gap-1.5 text-night/60 hover:text-night transition-colors text-sm focus:outline-none focus:ring-2 focus:ring-glacier/50 rounded-lg px-1"
          >
            <ArrowLeft className="w-4 h-4" />
            Juegos
          </button>
          <div className="flex-1 text-center">
            <h1 className="font-heading font-bold text-night text-base">{meta.name}</h1>
            <p className="text-night/40 text-xs">{meta.practices}</p>
          </div>
          <div className="w-16" />
        </div>
      </header>

      {/* Game content */}
      <Game />
    </div>
  )
}
