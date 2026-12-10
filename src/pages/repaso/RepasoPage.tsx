import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Layers,
  BarChart2,
  Zap,
  CheckCircle2,
  Flame,
} from 'lucide-react'
import PageHeader from '../../components/layout/PageHeader'
import { useEnrollment } from '../../contexts/AuthContext'
import type { Flashcard, FlashcardDeck, SRSRating, WordType } from '../../types'
import { getDueCards, getDecks, getStats, rateCard, type ReviewStats } from '../../services/flashcards'
import { describeInterval, nextSchedule } from '../../lib/srs'
import { localDate } from '../../lib/dates'
import SkeletonCard from '../../components/ui/SkeletonCard'
import AudioPlayer from '../../components/ui/AudioPlayer'
import EmptyState from '../../components/ui/EmptyState'

// ─── Types ────────────────────────────────────────────────────────────────────

type Tab = 'sesion' | 'mazos' | 'estadisticas'

// ─── Rating config ────────────────────────────────────────────────────────────

const RATING_CONFIG: {
  rating: SRSRating
  label: string
  className: string
}[] = [
  {
    rating: 'again',
    label: 'Otra vez',
    className: 'bg-error/10 text-error border border-error/30 hover:bg-error/20',
  },
  {
    rating: 'hard',
    label: 'Difícil',
    className: 'bg-warning/10 text-warning border border-warning/30 hover:bg-warning/20',
  },
  {
    rating: 'good',
    label: 'Bien',
    className: 'bg-glacier/10 text-glacier border border-glacier/30 hover:bg-glacier/20',
  },
  {
    rating: 'easy',
    label: 'Fácil',
    className: 'bg-success/10 text-success border border-success/30 hover:bg-success/20',
  },
]

// ─── Deck icon ────────────────────────────────────────────────────────────────

const WORD_TYPE_ICONS: Record<WordType | 'all', React.ReactNode> = {
  daily_life: <span className="text-xl">🌅</span>,
  personal: <span className="text-xl">👤</span>,
  professional: <span className="text-xl">💼</span>,
  phrasal_verb: <span className="text-xl">🔗</span>,
  collocation: <span className="text-xl">📎</span>,
  idiom: <span className="text-xl">💬</span>,
  extra: <span className="text-xl">⭐</span>,
  all: <span className="text-xl">📦</span>,
}

// ─── Flashcard component ──────────────────────────────────────────────────────

interface FlashcardViewProps {
  card: Flashcard
  isFlipped: boolean
  onFlip: () => void
}

function FlashcardView({ card, isFlipped, onFlip }: FlashcardViewProps) {
  return (
    <button
      onClick={onFlip}
      className="w-full cursor-pointer focus:outline-none focus:ring-2 focus:ring-glacier/50 rounded-2xl"
      aria-label={isFlipped ? 'Tarjeta revelada' : 'Toca para revelar'}
    >
      <div className="gradient-glacier rounded-2xl p-6 md:p-8 min-h-[220px] flex flex-col items-center justify-center gap-4 text-white shadow-lg">
        <p className="text-2xl md:text-3xl font-heading font-extrabold text-center tracking-wide">
          {isFlipped ? card.back : card.front}
        </p>

        {isFlipped && card.word?.ipa && (
          <p className="text-white/70 text-sm font-mono">{card.word.ipa}</p>
        )}

        {isFlipped && card.word?.exampleSentence && (
          <div className="w-full max-w-xs mx-auto border-t border-white/20 pt-3 text-center">
            <p className="text-white/80 text-sm italic">"{card.word.exampleSentence}"</p>
            {card.word.exampleTranslation && (
              <p className="text-white/50 text-xs mt-1">"{card.word.exampleTranslation}"</p>
            )}
          </div>
        )}

        {!isFlipped && (
          <p className="text-white/60 text-xs font-medium mt-2">Toca para revelar</p>
        )}
        {isFlipped && (
          <p className="text-white/60 text-xs font-medium">Revelado</p>
        )}
      </div>
    </button>
  )
}

// ─── Session screen ───────────────────────────────────────────────────────────

interface SessionProps {
  cards: Flashcard[]
  isFreePractice?: boolean
  onComplete: (correct: number, total: number) => void
}

function SessionScreen({ cards, isFreePractice = false, onComplete }: SessionProps) {
  const [current, setCurrent] = useState(0)
  const [isFlipped, setIsFlipped] = useState(false)
  const [correctCount, setCorrectCount] = useState(0)
  const [rating, setRating] = useState(false)
  const [saveFailed, setSaveFailed] = useState(false)

  const card = cards[current]

  const handleFlip = useCallback(() => {
    if (!isFlipped) setIsFlipped(true)
  }, [isFlipped])

  const handleRate = useCallback(async (r: SRSRating) => {
    if (rating) return
    setRating(true)
    try {
      if (!isFreePractice) {
        await rateCard(card, r)
      }
      setSaveFailed(false)
    } catch (e) {
      console.error(e)
      setSaveFailed(true)
      setRating(false)
      return
    }
    const isCorrect = r === 'good' || r === 'easy'
    const newCorrect = correctCount + (isCorrect ? 1 : 0)
    if (current + 1 >= cards.length) {
      onComplete(newCorrect, cards.length)
    } else {
      setCorrectCount(newCorrect)
      setCurrent(c => c + 1)
      setIsFlipped(false)
      setRating(false)
    }
  }, [card, cards.length, correctCount, current, isFreePractice, onComplete, rating])

  const pct = Math.round((current / cards.length) * 100)

  return (
    <div className="space-y-4">
      {/* Free practice badge */}
      {isFreePractice && (
        <div className="flex justify-center">
          <span className="px-3 py-1 bg-aurora-violet/10 text-aurora-violet text-xs font-bold rounded-full border border-aurora-violet/20">
            Práctica libre — no afecta tu calendario SRS
          </span>
        </div>
      )}

      {/* Progress */}
      <div>
        <div className="flex justify-between text-xs text-night/50 mb-1.5">
          <span>Tarjeta {current + 1} de {cards.length}</span>
          <span>{pct}%</span>
        </div>
        <div className="h-2 bg-night/10 rounded-full overflow-hidden">
          <div
            className="h-full gradient-glacier rounded-full transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Flashcard */}
      <FlashcardView card={card} isFlipped={isFlipped} onFlip={handleFlip} />

      {/* Audio */}
      {isFlipped && (
        <div className="flex justify-center">
          <AudioPlayer key={card.id} text={card.word.word} label="Escuchar pronunciación" compact />
        </div>
      )}

      {/* Rating buttons */}
      {isFlipped && (
        <div>
          {saveFailed && (
            <p className="text-center text-sm text-error mb-2">No pudimos guardar tu respuesta. Inténtalo de nuevo.</p>
          )}
          <p className="text-center text-xs text-night/50 mb-3 font-medium">¿Qué tan bien lo recordaste?</p>
          <div className="grid grid-cols-4 gap-2">
            {RATING_CONFIG.map(cfg => (
              <button
                key={cfg.rating}
                onClick={() => handleRate(cfg.rating)}
                disabled={rating}
                className={`flex flex-col items-center gap-0.5 px-2 py-2.5 rounded-xl text-center transition-all focus:outline-none focus:ring-2 focus:ring-glacier/50 ${cfg.className} ${rating ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <span className="text-sm font-semibold">{cfg.label}</span>
                {!isFreePractice && (
                  <span className="text-[10px] opacity-70">
                    {describeInterval(nextSchedule(cfg.rating, card).interval)}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Session complete ─────────────────────────────────────────────────────────

interface SessionCompleteProps {
  correct: number
  total: number
  onBack: () => void
}

function SessionComplete({ correct, total, onBack }: SessionCompleteProps) {
  const navigate = useNavigate()
  const pct = total > 0 ? Math.round((correct / total) * 100) : 0

  return (
    <div className="flex flex-col items-center text-center gap-6 py-10">
      <div className="w-20 h-20 gradient-glacier rounded-2xl flex items-center justify-center">
        <CheckCircle2 className="w-10 h-10 text-white" />
      </div>
      <div>
        <h2 className="font-heading font-extrabold text-night text-2xl mb-1">¡Repaso completo!</h2>
        <p className="text-night/50 text-sm">¡Buen trabajo hoy!</p>
      </div>
      <div className="grid grid-cols-3 gap-4 w-full max-w-xs">
        <div className="bg-white rounded-2xl p-3 shadow-sm border border-night/5 text-center">
          <p className="font-heading font-extrabold text-glacier text-xl">{total}</p>
          <p className="text-xs text-night/50">Tarjetas</p>
        </div>
        <div className="bg-white rounded-2xl p-3 shadow-sm border border-night/5 text-center">
          <p className="font-heading font-extrabold text-glacier text-xl">{correct}/{total}</p>
          <p className="text-xs text-night/50">Aciertos</p>
        </div>
        <div className="bg-white rounded-2xl p-3 shadow-sm border border-night/5 text-center">
          <p className="font-heading font-extrabold text-glacier text-xl">{pct}%</p>
          <p className="text-xs text-night/50">Precisión</p>
        </div>
      </div>
      <div className="flex flex-col gap-2 w-full max-w-xs">
        <button
          onClick={onBack}
          className="w-full py-3 rounded-xl gradient-glacier text-white font-semibold text-sm hover:opacity-90 transition-opacity focus:outline-none focus:ring-2 focus:ring-glacier/50"
        >
          Volver al inicio
        </button>
        <button
          onClick={() => navigate('/')}
          className="w-full py-3 rounded-xl border border-night/10 text-night/60 font-semibold text-sm hover:bg-ice transition-colors focus:outline-none focus:ring-2 focus:ring-glacier/50"
        >
          Ir al inicio
        </button>
      </div>
    </div>
  )
}

// ─── Sesion tab ───────────────────────────────────────────────────────────────

type SessionState = 'idle' | 'playing' | 'done'

interface SesionTabProps {
  dueCards: Flashcard[]
  loading: boolean
  onFinished: () => void
}

function SesionTab({ dueCards, loading, onFinished }: SesionTabProps) {
  const [sessionState, setSessionState] = useState<SessionState>('idle')
  const [sessionCards, setSessionCards] = useState<Flashcard[]>([])
  const [result, setResult] = useState<{ correct: number; total: number } | null>(null)

  const newCards = dueCards.filter(c => c.status === 'new')
  const reviewCards = dueCards.filter(c => c.status !== 'new')
  const total = dueCards.length
  const estimatedMin = Math.max(5, Math.round(total * 1.2))

  function startSession() {
    setSessionCards(dueCards)
    setSessionState('playing')
    setResult(null)
  }

  function handleComplete(correct: number, totalCards: number) {
    setResult({ correct, total: totalCards })
    setSessionState('done')
    onFinished()
  }

  function handleBack() {
    setSessionState('idle')
    setResult(null)
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <SkeletonCard lines={3} />
      </div>
    )
  }

  if (sessionState === 'done' && result) {
    return (
      <SessionComplete
        correct={result.correct}
        total={result.total}
        onBack={handleBack}
      />
    )
  }

  if (sessionState === 'playing') {
    return (
      <SessionScreen
        cards={sessionCards}
        onComplete={handleComplete}
      />
    )
  }

  // Idle — no cards due
  if (dueCards.length === 0) {
    return (
      <EmptyState
        icon={CheckCircle2}
        title="¡Sin pendientes hoy!"
        description="Las palabras de tus clases aparecen aquí cuando toca repasarlas. También puedes practicar desde Mis mazos."
      />
    )
  }

  // Idle — summary
  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-night/5">
        <h2 className="font-heading font-bold text-night mb-1">Repaso de hoy</h2>
        <p className="text-night/60 text-sm">
          {total} tarjetas ·{' '}
          <span className="text-glacier font-semibold">{newCards.length} nuevas</span>
          {' '}+{' '}
          <span className="text-glacier font-semibold">{reviewCards.length} de repaso</span>
        </p>
      </div>

      {/* Start card */}
      <div className="gradient-glacier rounded-2xl p-6 text-white shadow-lg">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
            <Zap className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="font-heading font-extrabold text-lg">¡Empieza tu repaso!</h3>
            <p className="text-white/70 text-sm">Tiempo estimado: ~{estimatedMin} min</p>
          </div>
        </div>

        <div className="flex gap-4 mb-5">
          <div className="bg-white/15 rounded-xl px-3 py-2 text-center flex-1">
            <p className="font-bold text-lg">{newCards.length}</p>
            <p className="text-white/70 text-xs">Nuevas</p>
          </div>
          <div className="bg-white/15 rounded-xl px-3 py-2 text-center flex-1">
            <p className="font-bold text-lg">{reviewCards.length}</p>
            <p className="text-white/70 text-xs">Repaso</p>
          </div>
          <div className="bg-white/15 rounded-xl px-3 py-2 text-center flex-1">
            <p className="font-bold text-lg">{estimatedMin}'</p>
            <p className="text-white/70 text-xs">Estimado</p>
          </div>
        </div>

        <button
          onClick={startSession}
          className="w-full py-3 bg-white text-glacier font-semibold rounded-xl hover:bg-white/90 transition-opacity focus:outline-none focus:ring-2 focus:ring-white/50 text-sm"
        >
          Empezar repaso
        </button>
      </div>
    </div>
  )
}

// ─── Mazos tab ────────────────────────────────────────────────────────────────

interface MazosTabProps {
  decks: FlashcardDeck[]
  loading: boolean
}

type FreePracticeState = 'idle' | 'playing' | 'done'

function MazosTab({ decks, loading }: MazosTabProps) {
  const [activeDeck, setActiveDeck] = useState<FlashcardDeck | null>(null)
  const [practiceState, setPracticeState] = useState<FreePracticeState>('idle')
  const [result, setResult] = useState<{ correct: number; total: number } | null>(null)

  function startDeck(deck: FlashcardDeck) {
    setActiveDeck(deck)
    setPracticeState('playing')
  }

  function handleComplete(correct: number, total: number) {
    setResult({ correct, total })
    setPracticeState('done')
  }

  function handleBack() {
    setPracticeState('idle')
    setActiveDeck(null)
    setResult(null)
  }

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <SkeletonCard lines={3} />
        <SkeletonCard lines={3} />
      </div>
    )
  }

  if (practiceState === 'done' && result) {
    return (
      <SessionComplete
        correct={result.correct}
        total={result.total}
        onBack={handleBack}
      />
    )
  }

  if (practiceState === 'playing' && activeDeck) {
    return (
      <SessionScreen
        cards={activeDeck.cards}
        isFreePractice
        onComplete={handleComplete}
      />
    )
  }

  if (decks.length === 0) {
    return (
      <EmptyState
        icon={Layers}
        title="Sin mazos todavía"
        description="Completa días de estudio para desbloquear tus mazos de vocabulario."
      />
    )
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {decks.map(deck => {
        const icon = WORD_TYPE_ICONS[deck.wordType ?? 'all']
        return (
          <div
            key={deck.id}
            className="bg-white rounded-2xl p-4 shadow-sm border border-night/5 flex flex-col gap-3"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-ice flex items-center justify-center flex-shrink-0">
                {icon}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-heading font-bold text-night text-sm truncate">{deck.name}</h3>
                <p className="text-xs text-night/50">
                  {deck.cards.length} tarjetas
                  {deck.pendingToday > 0 && (
                    <span className="text-glacier font-semibold">
                      {' '}· {deck.pendingToday} pendientes hoy
                    </span>
                  )}
                </p>
              </div>
            </div>
            <button
              onClick={() => startDeck(deck)}
              className="w-full py-2 border border-glacier text-glacier text-sm font-semibold rounded-xl hover:bg-glacier/5 transition-colors focus:outline-none focus:ring-2 focus:ring-glacier/50"
            >
              Practicar
            </button>
          </div>
        )
      })}
    </div>
  )
}

// ─── Stats tab ────────────────────────────────────────────────────────────────

interface StatsTabProps {
  stats: ReviewStats | null
  loading: boolean
}

function StatsTab({ stats, loading }: StatsTabProps) {
  if (loading || !stats) {
    return (
      <div className="space-y-4">
        <SkeletonCard lines={3} />
        <SkeletonCard lines={4} />
      </div>
    )
  }

  const today = localDate()
  const maxCount = Math.max(...stats.forecast.map(f => f.count), 1)

  return (
    <div className="space-y-4">
      {/* Summary row */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-night/5">
        <h2 className="font-heading font-bold text-night text-sm mb-3">Tu vocabulario</h2>
        <div className="grid grid-cols-3 gap-3 mb-3">
          <div className="bg-sky-50 rounded-xl p-3 text-center">
            <p className="font-heading font-extrabold text-sky-500 text-xl">{stats.new}</p>
            <p className="text-xs text-night/50">Nuevas</p>
          </div>
          <div className="bg-warning/10 rounded-xl p-3 text-center">
            <p className="font-heading font-extrabold text-warning text-xl">{stats.learning}</p>
            <p className="text-xs text-night/50">Aprendiendo</p>
          </div>
          <div className="bg-success/10 rounded-xl p-3 text-center">
            <p className="font-heading font-extrabold text-success text-xl">{stats.mastered}</p>
            <p className="text-xs text-night/50">Dominadas</p>
          </div>
        </div>
        {stats.accuracy !== null && (
          <div className="flex items-center gap-2 px-3 py-2.5 bg-ice rounded-xl">
            <Flame className="w-4 h-4 text-glacier flex-shrink-0" />
            <span className="text-sm text-night/70">
              Recordadas en el último repaso:{' '}
              <span className="font-semibold text-glacier">{stats.accuracy}%</span>
            </span>
          </div>
        )}
      </div>

      {/* 7-day forecast */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-night/5">
        <div className="flex items-center gap-2 mb-4">
          <BarChart2 className="w-4 h-4 text-glacier" />
          <h2 className="font-heading font-bold text-night text-sm">Pronóstico — próximos 7 días</h2>
        </div>
        <div className="flex items-end gap-2 h-28">
          {stats.forecast.map(f => {
            const isToday = f.date === today
            const height = maxCount > 0 ? Math.max(8, Math.round((f.count / maxCount) * 96)) : 8
            const shortDate = f.date.slice(5).replace('-', '/')
            return (
              <div key={f.date} className="flex-1 flex flex-col items-center gap-1">
                <span className="text-[10px] font-semibold text-night/60">{f.count}</span>
                <div
                  className={`w-full rounded-t-md transition-all ${isToday ? 'gradient-glacier' : 'bg-night/10'}`}
                  style={{ height: `${height}px` }}
                />
                <span className={`text-[10px] font-medium ${isToday ? 'text-glacier font-bold' : 'text-night/40'}`}>
                  {shortDate}
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function RepasoPage() {
  const { id: enrollmentId } = useEnrollment()
  const [activeTab, setActiveTab] = useState<Tab>('sesion')
  const [dueCards, setDueCards] = useState<Flashcard[]>([])
  const [decks, setDecks] = useState<FlashcardDeck[]>([])
  const [stats, setStats] = useState<ReviewStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)

  const load = useCallback(async () => {
    try {
      const [cards, deckList, reviewStats] = await Promise.all([
        getDueCards(enrollmentId), getDecks(enrollmentId), getStats(enrollmentId),
      ])
      setDueCards(cards)
      setDecks(deckList)
      setStats(reviewStats)
      setFailed(false)
    } catch (err) {
      console.error(err)
      setFailed(true)
    } finally {
      setLoading(false)
    }
  }, [enrollmentId])

  useEffect(() => { void load() }, [load])

  const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'sesion', label: 'Sesión de hoy', icon: <Zap className="w-4 h-4" /> },
    { id: 'mazos', label: 'Mis mazos', icon: <Layers className="w-4 h-4" /> },
    { id: 'estadisticas', label: 'Estadísticas', icon: <BarChart2 className="w-4 h-4" /> },
  ]

  return (
    <>
      <PageHeader title="Repaso" />
      <div className="max-w-6xl mx-auto px-4 md:px-6 py-6 pb-24">
        {/* Tab bar */}
        <div className="flex gap-1 p-1 bg-ice rounded-xl mb-6 overflow-x-auto">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs md:text-sm font-semibold transition-all whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-glacier/50 flex-1 justify-center ${
                activeTab === tab.id
                  ? 'bg-white text-glacier shadow-sm'
                  : 'text-night/50 hover:text-night'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {failed && (
          <p className="text-sm text-error bg-error/10 rounded-2xl p-4 mb-4">
            No pudimos cargar tu repaso. Revisa tu conexión y recarga la página.
          </p>
        )}

        {/* Tab content */}
        {!failed && activeTab === 'sesion' && (
          <SesionTab dueCards={dueCards} loading={loading} onFinished={() => void load()} />
        )}
        {!failed && activeTab === 'mazos' && (
          <MazosTab decks={decks} loading={loading} />
        )}
        {!failed && activeTab === 'estadisticas' && (
          <StatsTab stats={stats} loading={loading} />
        )}
      </div>
    </>
  )
}
