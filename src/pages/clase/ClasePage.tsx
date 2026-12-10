import { useState, useEffect, useRef, useMemo } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  CheckCircle2,
  X,
  Pause,
  Play,
  ChevronRight,
  Volume2,
  BookOpen,
  Send,
  RotateCcw,
  AlertTriangle,
  Star,
  Sparkles,
} from 'lucide-react'
import { ExitConfirmModal } from '../../components/layout/FocusLayout'
import AudioPlayer from '../../components/ui/AudioPlayer'
import { useToast } from '../../contexts/ToastContext'
import { useAuth } from '../../contexts/AuthContext'
import { getWords } from '../../services/words'
import { getDay, completeDay } from '../../services/curriculum'
import type { Word, Day, CEFRLevel } from '../../types'
import {
  generateBlockInput,
  generateBlockVocabulary,
  generateBlockGrammar,
  generateBlockPractice,
  generateBlockSimulation,
  generateBlockWriting,
} from '../../lib/ai/blockContent'

// ─── Types ────────────────────────────────────────────────────────────────────

type BlockType =
  | 'commitment_review'
  | 'flashcard_review'
  | 'input'
  | 'vocabulary'
  | 'phrasal_verbs'
  | 'grammar'
  | 'practice'
  | 'simulation'
  | 'writing'
  | 'evaluation'

interface GrammarExample {
  sentence: string
  translation: string
  highlight?: string
}

interface ExerciseQuestion {
  id: string
  type: 'multiple_choice' | 'fill_blank' | 'true_false' | 'ordering'
  prompt: string
  options?: string[]
  correctAnswer: string
}

interface SimulationTurn {
  speaker: 'character' | 'student'
  text: string
}

interface MockBlock {
  type: BlockType
  title: string
  inputType?: 'dialogue' | 'reading'
  text?: string
  discoveryQuestion?: string
  explanation?: string
  examples?: GrammarExample[]
  exercises?: ExerciseQuestion[]
  character?: string
  characterRole?: string
  totalTurns?: number
  turns?: SimulationTurn[]
  questions?: ExerciseQuestion[]
  words?: Word[]
  writingPrompt?: string
  writingHints?: string[]
}

// ─── Mock Day 1 blocks ────────────────────────────────────────────────────────

const MOCK_DAY1_BLOCKS: MockBlock[] = [
  { type: 'commitment_review', title: 'Revisión del compromiso' },
  { type: 'flashcard_review', title: 'Repaso de flashcards' },
  {
    type: 'input',
    title: 'Diálogo del día',
    inputType: 'dialogue',
    text: 'A: Good morning! My name is Sarah. What is your name?\nB: Good morning! My name is Carlos. Nice to meet you, Sarah!\nA: Nice to meet you too! Where are you from, Carlos?\nB: I am from Colombia. And you?\nA: I am from the United States. Welcome!',
  },
  { type: 'vocabulary', title: 'Palabras del día' },
  {
    type: 'grammar',
    title: 'Gramática',
    discoveryQuestion: '¿Qué notas sobre el verbo "to be" en estas frases?',
    explanation:
      'El verbo "to be" (ser/estar) tiene tres formas: AM (yo), IS (él/ella/eso), ARE (tú/nosotros/ellos)',
    examples: [
      { sentence: 'I am María.', translation: 'Yo soy María.', highlight: 'am' },
      { sentence: 'She is from Colombia.', translation: 'Ella es de Colombia.', highlight: 'is' },
      { sentence: 'We are students.', translation: 'Somos estudiantes.', highlight: 'are' },
    ],
  },
  {
    type: 'practice',
    title: 'Práctica',
    exercises: [
      {
        id: 'p1',
        type: 'multiple_choice',
        prompt: 'Choose the correct form: "She ___ happy."',
        options: ['am', 'is', 'are', 'be'],
        correctAnswer: 'is',
      },
      {
        id: 'p2',
        type: 'fill_blank',
        prompt: 'I ___ from Colombia.',
        correctAnswer: 'am',
      },
      {
        id: 'p3',
        type: 'true_false',
        prompt: '"They are students" is correct English.',
        correctAnswer: 'true',
      },
    ],
  },
  {
    type: 'simulation',
    title: 'Simulación',
    character: 'Sarah',
    characterRole: 'Colega nueva',
    totalTurns: 4,
    turns: [
      { speaker: 'character', text: 'Hi! I am Sarah. Nice to meet you! What is your name?' },
      { speaker: 'student', text: '' },
      { speaker: 'character', text: 'Oh! Where are you from?' },
      { speaker: 'student', text: '' },
    ],
  },
  {
    type: 'writing',
    title: 'Producción escrita',
  },
  {
    type: 'evaluation',
    title: 'Evaluación final',
    questions: [
      {
        id: 'e1',
        type: 'multiple_choice',
        prompt: 'How do you introduce yourself?',
        options: ['My name is...', 'I have name...', 'Me call...', 'I am name...'],
        correctAnswer: 'My name is...',
      },
      {
        id: 'e2',
        type: 'fill_blank',
        prompt: 'Complete: "Nice to ___ you!"',
        correctAnswer: 'meet',
      },
      {
        id: 'e3',
        type: 'true_false',
        prompt: '"Good morning" is used in the afternoon.',
        correctAnswer: 'false',
      },
      {
        id: 'e4',
        type: 'multiple_choice',
        prompt: 'She ___ from England.',
        options: ['am', 'is', 'are', 'be'],
        correctAnswer: 'is',
      },
      {
        id: 'e5',
        type: 'fill_blank',
        prompt: 'I ___ 25 years old.',
        correctAnswer: 'am',
      },
    ],
  },
]

// ─── Sample flashcards for Day 1 ──────────────────────────────────────────────

const SAMPLE_FLASHCARDS = [
  { id: 'fc1', front: 'hello', back: 'hola', ipa: '/həˈloʊ/' },
  { id: 'fc2', front: 'goodbye', back: 'adiós / hasta luego', ipa: '/ɡʊdˈbaɪ/' },
  { id: 'fc3', front: 'thank you', back: 'gracias', ipa: '/θæŋk juː/' },
]

type SRSRating = 'again' | 'good' | 'easy'

// ─── Block step indicator ─────────────────────────────────────────────────────

function BlockStepBar({
  total,
  current,
  completed,
}: {
  total: number
  current: number
  completed: Set<number>
}) {
  return (
    <div className="flex items-center gap-1.5 justify-center flex-wrap">
      {Array.from({ length: total }, (_, i) => {
        const isDone = completed.has(i)
        const isCurrent = i === current
        return (
          <div key={i} className="relative flex items-center justify-center">
            {isDone ? (
              <div className="w-7 h-7 rounded-full bg-glacier flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4 text-white" />
              </div>
            ) : isCurrent ? (
              <div className="w-7 h-7 rounded-full border-2 border-glacier bg-glacier/10 flex items-center justify-center animate-pulse">
                <div className="w-2.5 h-2.5 rounded-full bg-glacier" />
              </div>
            ) : (
              <div className="w-7 h-7 rounded-full border-2 border-ice bg-snow flex items-center justify-center">
                <div className="w-2 h-2 rounded-full bg-night/20" />
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

// ─── Word Panel ───────────────────────────────────────────────────────────────

function WordPanel({
  word,
  onClose,
  onSave,
}: {
  word: Word
  onClose: () => void
  onSave: (w: Word) => void
}) {
  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-black/30"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="fixed right-0 top-0 bottom-0 z-50 w-full md:w-80 bg-white shadow-2xl flex flex-col animate-slide-in-right overflow-y-auto">
        <div className="flex items-center justify-between p-4 border-b border-ice sticky top-0 bg-white">
          <h3 className="font-heading font-bold text-night text-lg">{word.word}</h3>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-xl hover:bg-snow text-night/50 hover:text-night transition-colors"
            aria-label="Cerrar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="flex-1 p-4 flex flex-col gap-4">
          {word.ipa && (
            <p className="text-glacier text-sm font-mono">{word.ipa}</p>
          )}
          {word.approximatePronunciation && (
            <p className="text-night/50 text-xs">{word.approximatePronunciation}</p>
          )}
          <div className="bg-glacier/10 rounded-xl px-3 py-2">
            <p className="text-night font-semibold text-base">{word.translation}</p>
          </div>
          {word.audioUrl && (
            <AudioPlayer audioUrl={word.audioUrl} label="Escuchar" compact />
          )}
          <div className="bg-ice rounded-xl p-3">
            <p className="text-sm text-night leading-relaxed italic">"{word.exampleSentence}"</p>
            <p className="text-xs text-night/50 mt-1">{word.exampleTranslation}</p>
          </div>
          {word.tipLearn && (
            <div className="flex flex-col gap-1">
              <p className="text-xs font-semibold text-night/50 uppercase tracking-wide">Consejo</p>
              <p className="text-sm text-night/80 leading-relaxed">{word.tipLearn}</p>
            </div>
          )}
          {word.tipRelate && (
            <div className="flex flex-col gap-1">
              <p className="text-xs font-semibold text-night/50 uppercase tracking-wide">Relaciona</p>
              <p className="text-sm text-night/80 leading-relaxed">{word.tipRelate}</p>
            </div>
          )}
          {word.tipPractice && (
            <div className="flex flex-col gap-1">
              <p className="text-xs font-semibold text-night/50 uppercase tracking-wide">Practica</p>
              <p className="text-sm text-night/80 leading-relaxed">{word.tipPractice}</p>
            </div>
          )}
        </div>
        <div className="p-4 border-t border-ice">
          <button
            onClick={() => onSave(word)}
            className="w-full py-2.5 rounded-xl bg-glacier text-white font-semibold text-sm hover:bg-glacier/90 transition-colors flex items-center justify-center gap-2"
          >
            <Star className="w-4 h-4" />
            Guardar palabra
          </button>
        </div>
      </div>
    </>
  )
}

// ─── Commitment Review Block ──────────────────────────────────────────────────

function CommitmentReviewBlock({ onComplete }: { onComplete: () => void }) {
  const isFirstDay = true // Hardcoded for Day 1

  return (
    <div className="flex flex-col gap-4">
      <div className="bg-white rounded-2xl border border-ice p-5 flex flex-col gap-3">
        <div className="flex items-center gap-2 text-glacier">
          <BookOpen className="w-5 h-5" />
          <h3 className="font-heading font-bold text-night text-lg">Revisión del compromiso de ayer</h3>
        </div>
        {isFirstDay ? (
          <div className="flex flex-col gap-3 items-center py-4 text-center">
            <div className="text-4xl">🌱</div>
            <p className="text-night/70 text-sm leading-relaxed">
              Aún no tienes compromisos. ¡Es tu primer día!
            </p>
            <p className="text-night/50 text-xs">
              Al terminar la clase recibirás tu primer compromiso de práctica.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <p className="text-sm text-night/60">Responde honestamente para continuar:</p>
          </div>
        )}
      </div>
      <button
        onClick={onComplete}
        className="w-full py-3 rounded-xl bg-glacier text-white font-semibold hover:bg-glacier/90 transition-colors flex items-center justify-center gap-2"
      >
        {isFirstDay ? 'Comenzar el día' : 'Marcar como revisado'}
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  )
}

// ─── Flashcard Review Block ───────────────────────────────────────────────────

function FlashcardReviewBlock({ onComplete }: { onComplete: () => void }) {
  const [cardIndex, setCardIndex] = useState(0)
  const [isFlipped, setIsFlipped] = useState(false)
  const [ratings, setRatings] = useState<Record<string, SRSRating>>({})
  const [done, setDone] = useState(false)

  const card = SAMPLE_FLASHCARDS[cardIndex]
  const total = SAMPLE_FLASHCARDS.length
  const allRated = Object.keys(ratings).length === total

  function handleRate(rating: SRSRating) {
    const updated = { ...ratings, [card.id]: rating }
    setRatings(updated)
    if (cardIndex < total - 1) {
      setCardIndex(i => i + 1)
      setIsFlipped(false)
    } else {
      setDone(true)
    }
  }

  const ratingConfig: { rating: SRSRating; label: string; sublabel: string; className: string }[] = [
    { rating: 'again', label: 'Otra vez', sublabel: 'en 1 min', className: 'bg-red-50 text-red-500 border border-red-200 hover:bg-red-100' },
    { rating: 'good', label: 'Bien', sublabel: 'en 6 días', className: 'bg-glacier/10 text-glacier border border-glacier/30 hover:bg-glacier/20' },
    { rating: 'easy', label: 'Fácil', sublabel: 'en 21 días', className: 'bg-green-50 text-green-600 border border-green-200 hover:bg-green-100' },
  ]

  if (done || allRated) {
    return (
      <div className="flex flex-col gap-4">
        <div className="bg-white rounded-2xl border border-ice p-6 text-center flex flex-col gap-3">
          <div className="text-4xl">🎉</div>
          <h3 className="font-heading font-bold text-night text-lg">¡Repaso completado!</h3>
          <p className="text-night/60 text-sm">Revisaste {total} flashcards. ¡Buen trabajo!</p>
        </div>
        <button
          onClick={onComplete}
          className="w-full py-3 rounded-xl bg-glacier text-white font-semibold hover:bg-glacier/90 transition-colors flex items-center justify-center gap-2"
        >
          Completar repaso
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between text-sm text-night/50">
        <span>Tarjeta {cardIndex + 1} de {total}</span>
        <span>{Object.keys(ratings).length} calificadas</span>
      </div>

      {/* Card flip */}
      <button
        onClick={() => setIsFlipped(f => !f)}
        className="w-full min-h-40 rounded-2xl border-2 border-ice bg-white shadow-sm hover:shadow-md transition-all flex flex-col items-center justify-center gap-3 p-6 cursor-pointer focus:outline-none focus:ring-2 focus:ring-glacier/40"
      >
        {!isFlipped ? (
          <>
            <p className="text-3xl font-heading font-bold text-night">{card.front}</p>
            <p className="text-xs text-glacier font-mono">{card.ipa}</p>
            <p className="text-xs text-night/40 mt-2">Toca para ver la traducción</p>
          </>
        ) : (
          <>
            <p className="text-2xl font-semibold text-glacier">{card.back}</p>
            <p className="text-sm text-night/60 font-mono">{card.ipa}</p>
            <p className="text-xs text-night/40 mt-2">¿Cómo te fue?</p>
          </>
        )}
      </button>

      {/* Rating buttons — only show when flipped */}
      {isFlipped && (
        <div className="grid grid-cols-3 gap-2">
          {ratingConfig.map(r => (
            <button
              key={r.rating}
              onClick={() => handleRate(r.rating)}
              className={`flex flex-col items-center py-3 px-2 rounded-xl text-sm font-semibold transition-colors ${r.className}`}
            >
              <span>{r.label}</span>
              <span className="text-xs font-normal opacity-70">{r.sublabel}</span>
            </button>
          ))}
        </div>
      )}

      {!isFlipped && (
        <button
          onClick={() => setIsFlipped(true)}
          className="w-full py-3 rounded-xl border border-glacier/30 text-glacier font-semibold text-sm hover:bg-glacier/5 transition-colors"
        >
          Revelar respuesta
        </button>
      )}
    </div>
  )
}

// ─── Input Block (Dialogue / Reading) ────────────────────────────────────────

function InputBlock({
  block,
  onComplete,
  onWordClick,
}: {
  block: MockBlock
  onComplete: () => void
  onWordClick: (word: string) => void
}) {
  const [showTranscript, setShowTranscript] = useState(true)
  const text = block.text ?? ''
  const isDialogue = block.inputType === 'dialogue'
  const lines = text.split('\n').filter(Boolean)

  function renderClickableText(line: string, lineIdx: number) {
    const words = line.split(' ')
    return (
      <span key={lineIdx}>
        {words.map((w, wi) => {
          const clean = w.replace(/[^a-zA-Z']/g, '')
          return (
            <span key={wi}>
              <button
                onClick={() => clean && onWordClick(clean.toLowerCase())}
                className="hover:text-glacier hover:underline transition-colors cursor-pointer inline"
              >
                {w}
              </button>
              {wi < words.length - 1 ? ' ' : ''}
            </span>
          )
        })}
      </span>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h3 className="font-heading font-bold text-night text-lg">
          {isDialogue ? 'Diálogo del día' : 'Lectura del día'}
        </h3>
        <button
          onClick={() => setShowTranscript(t => !t)}
          className="flex items-center gap-1.5 text-sm text-glacier font-medium px-3 py-1.5 rounded-xl border border-glacier/30 hover:bg-glacier/5 transition-colors"
        >
          <BookOpen className="w-3.5 h-3.5" />
          {showTranscript ? 'Ocultar' : 'Ver transcript'}
        </button>
      </div>

      {showTranscript && (
        <div className="bg-white rounded-2xl border border-ice p-5 flex flex-col gap-3">
          <p className="text-xs text-night/40 mb-1">Toca cualquier palabra para ver su definición</p>
          {isDialogue ? (
            <div className="flex flex-col gap-3">
              {lines.map((line, i) => {
                const isA = line.startsWith('A:')
                const isB = line.startsWith('B:')
                const content = line.replace(/^[AB]: /, '')
                return (
                  <div key={i} className={`flex gap-2 ${isB ? 'flex-row-reverse' : ''}`}>
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0 ${isA ? 'bg-glacier' : 'bg-night/70'}`}>
                      {isA ? 'A' : 'B'}
                    </div>
                    <div className={`max-w-xs rounded-2xl px-3 py-2 text-sm leading-relaxed ${isA ? 'bg-glacier/10 text-night rounded-tl-none' : 'bg-ice text-night rounded-tr-none'}`}>
                      {renderClickableText(content, i)}
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <p className="text-night leading-relaxed text-sm">
              {lines.map((line, i) => renderClickableText(line, i))}
            </p>
          )}
        </div>
      )}

      <button
        onClick={onComplete}
        className="w-full py-3 rounded-xl bg-glacier text-white font-semibold hover:bg-glacier/90 transition-colors flex items-center justify-center gap-2"
      >
        Continuar
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  )
}

// ─── Vocabulary Block ─────────────────────────────────────────────────────────

function VocabularyBlock({
  words,
  onComplete,
  onSaveWord,
  onWordClick,
}: {
  words: Word[]
  onComplete: () => void
  onSaveWord: (w: Word) => void
  onWordClick: (w: Word) => void
}) {
  const [viewed, setViewed] = useState<Set<string>>(new Set())
  const canContinue = viewed.size >= Math.min(words.length, 3)

  const typeLabels: Record<string, string> = {
    daily_life: 'Vida cotidiana',
    personal: 'Personal',
    professional: 'Profesional',
    phrasal_verb: 'Phrasal verb',
    collocation: 'Colocación',
    idiom: 'Expresión',
    extra: 'Extra',
  }

  const grouped = words.reduce<Record<string, Word[]>>((acc, w) => {
    const k = w.type
    if (!acc[k]) acc[k] = []
    acc[k].push(w)
    return acc
  }, {})

  return (
    <div className="flex flex-col gap-4">
      <h3 className="font-heading font-bold text-night text-lg">Palabras del día</h3>
      <p className="text-sm text-night/50">
        {viewed.size} / {words.length} vistas
        {!canContinue && ` · Ve al menos ${Math.min(words.length, 3)} para continuar`}
      </p>

      {Object.entries(grouped).map(([type, groupWords]) => (
        <div key={type} className="flex flex-col gap-2">
          <p className="text-xs font-semibold text-night/40 uppercase tracking-wide">
            {typeLabels[type] ?? type}
          </p>
          {groupWords.map(w => (
            <div
              key={w.id}
              className={`bg-white rounded-2xl border transition-colors ${viewed.has(w.id) ? 'border-glacier/40 bg-glacier/5' : 'border-ice'} p-4 flex flex-col gap-2`}
              onClick={() => {
                setViewed(prev => new Set([...prev, w.id]))
              }}
            >
              <div className="flex items-start justify-between">
                <div>
                  <button
                    onClick={(e) => { e.stopPropagation(); onWordClick(w); setViewed(prev => new Set([...prev, w.id])) }}
                    className="font-heading font-bold text-night text-xl hover:text-glacier transition-colors"
                  >
                    {w.word}
                  </button>
                  {w.ipa && (
                    <p className="text-xs text-glacier font-mono">{w.ipa}</p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {w.audioUrl && (
                    <AudioPlayer audioUrl={w.audioUrl} compact />
                  )}
                  {viewed.has(w.id) && (
                    <CheckCircle2 className="w-5 h-5 text-glacier" />
                  )}
                </div>
              </div>

              <p className="text-night/70 font-medium text-sm">{w.translation}</p>

              <p className="text-xs text-night/50 italic">"{w.exampleSentence}"</p>

              {w.trap && (
                <div className="flex items-start gap-2 bg-amber-50 rounded-xl p-2.5 mt-1">
                  <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                  <p className="text-xs text-amber-700 leading-relaxed">{w.trap}</p>
                </div>
              )}

              <button
                onClick={(e) => { e.stopPropagation(); onSaveWord(w) }}
                className="mt-1 self-start flex items-center gap-1.5 text-xs text-glacier font-semibold px-3 py-1.5 rounded-xl border border-glacier/30 hover:bg-glacier/10 transition-colors"
              >
                <Star className="w-3.5 h-3.5" />
                Guardar palabra
              </button>
            </div>
          ))}
        </div>
      ))}

      <button
        disabled={!canContinue}
        onClick={onComplete}
        className={`w-full py-3 rounded-xl font-semibold transition-colors flex items-center justify-center gap-2 ${
          canContinue
            ? 'bg-glacier text-white hover:bg-glacier/90'
            : 'bg-ice text-night/30 cursor-not-allowed'
        }`}
      >
        Continuar
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  )
}

// ─── Grammar Block ────────────────────────────────────────────────────────────

function GrammarBlock({
  block,
  onComplete,
}: {
  block: MockBlock
  onComplete: () => void
}) {
  const [revealed, setRevealed] = useState(false)
  const examples = block.examples ?? []

  return (
    <div className="flex flex-col gap-4">
      <h3 className="font-heading font-bold text-night text-lg">Gramática</h3>

      {block.discoveryQuestion && (
        <div className="bg-glacier/10 rounded-2xl p-4">
          <p className="text-night font-semibold text-sm">{block.discoveryQuestion}</p>
        </div>
      )}

      <div className="flex flex-col gap-3">
        {examples.map((ex, i) => (
          <div key={i} className="bg-white rounded-2xl border border-ice p-4 flex flex-col gap-1">
            <p className="text-night text-base leading-relaxed">
              {ex.highlight
                ? ex.sentence.split(ex.highlight).map((part, pi, arr) =>
                    pi < arr.length - 1 ? (
                      <span key={pi}>
                        {part}
                        <mark className="bg-glacier/20 text-glacier font-bold rounded px-0.5">
                          {ex.highlight}
                        </mark>
                      </span>
                    ) : (
                      <span key={pi}>{part}</span>
                    )
                  )
                : ex.sentence}
            </p>
            <p className="text-xs text-night/50 italic">{ex.translation}</p>
          </div>
        ))}
      </div>

      {!revealed ? (
        <button
          onClick={() => setRevealed(true)}
          className="w-full py-3 rounded-xl border-2 border-glacier/30 text-glacier font-semibold hover:bg-glacier/5 transition-colors"
        >
          Revelar regla
        </button>
      ) : (
        <div className="bg-ice rounded-2xl p-4 border border-glacier/20">
          <p className="text-xs font-semibold text-glacier uppercase tracking-wide mb-2">La regla</p>
          <p className="text-night text-sm leading-relaxed">{block.explanation}</p>
        </div>
      )}

      <button
        disabled={!revealed}
        onClick={onComplete}
        className={`w-full py-3 rounded-xl font-semibold transition-colors flex items-center justify-center gap-2 ${
          revealed
            ? 'bg-glacier text-white hover:bg-glacier/90'
            : 'bg-ice text-night/30 cursor-not-allowed'
        }`}
      >
        Continuar
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  )
}

// ─── Exercise renderers ───────────────────────────────────────────────────────

function MultipleChoiceQuestion({
  q,
  answered,
  onAnswer,
  showFeedback,
}: {
  q: ExerciseQuestion
  answered?: string
  onAnswer: (id: string, ans: string) => void
  showFeedback: boolean
}) {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-night font-semibold text-sm leading-relaxed">{q.prompt}</p>
      <div className="grid grid-cols-2 gap-2">
        {(q.options ?? []).map(opt => {
          const isSelected = answered === opt
          const isCorrect = opt === q.correctAnswer
          let cls = 'border border-ice bg-white text-night hover:border-glacier/40 hover:bg-glacier/5'
          if (answered) {
            if (showFeedback) {
              if (isCorrect) cls = 'border-2 border-green-400 bg-green-50 text-green-700 font-semibold'
              else if (isSelected) cls = 'border-2 border-red-400 bg-red-50 text-red-600'
              else cls = 'border border-ice bg-white text-night/40'
            } else {
              cls = isSelected
                ? 'border-2 border-glacier bg-glacier/10 text-glacier font-semibold'
                : 'border border-ice bg-white text-night/40'
            }
          }
          return (
            <button
              key={opt}
              disabled={!!answered}
              onClick={() => onAnswer(q.id, opt)}
              className={`px-3 py-2.5 rounded-xl text-sm transition-colors ${cls}`}
            >
              {opt}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function FillBlankQuestion({
  q,
  answered,
  onAnswer,
  showFeedback,
}: {
  q: ExerciseQuestion
  answered?: string
  onAnswer: (id: string, ans: string) => void
  showFeedback: boolean
}) {
  const [val, setVal] = useState(answered ?? '')
  const isCorrect = answered?.toLowerCase().trim() === (q.correctAnswer as string).toLowerCase()

  return (
    <div className="flex flex-col gap-3">
      <p className="text-night font-semibold text-sm leading-relaxed">{q.prompt}</p>
      <div className="flex gap-2">
        <input
          type="text"
          value={val}
          onChange={e => setVal(e.target.value)}
          disabled={!!answered}
          placeholder="Escribe tu respuesta..."
          className={`flex-1 px-3 py-2.5 rounded-xl border text-sm outline-none transition-colors ${
            answered && showFeedback
              ? isCorrect
                ? 'border-green-400 bg-green-50 text-green-700'
                : 'border-red-400 bg-red-50 text-red-600'
              : 'border-ice focus:border-glacier focus:ring-1 focus:ring-glacier/30'
          }`}
          onKeyDown={e => {
            if (e.key === 'Enter' && val.trim() && !answered) {
              onAnswer(q.id, val.trim())
            }
          }}
        />
        {!answered && (
          <button
            onClick={() => val.trim() && onAnswer(q.id, val.trim())}
            disabled={!val.trim()}
            className="px-4 py-2.5 rounded-xl bg-glacier text-white text-sm font-semibold hover:bg-glacier/90 disabled:opacity-40 transition-colors"
          >
            OK
          </button>
        )}
      </div>
      {answered && showFeedback && !isCorrect && (
        <p className="text-xs text-green-600 font-medium">
          Respuesta correcta: <span className="font-bold">{q.correctAnswer as string}</span>
        </p>
      )}
    </div>
  )
}

function TrueFalseQuestion({
  q,
  answered,
  onAnswer,
  showFeedback,
}: {
  q: ExerciseQuestion
  answered?: string
  onAnswer: (id: string, ans: string) => void
  showFeedback: boolean
}) {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-night font-semibold text-sm leading-relaxed">{q.prompt}</p>
      <div className="flex gap-2">
        {['true', 'false'].map(opt => {
          const isSelected = answered === opt
          const isCorrect = opt === q.correctAnswer
          let cls = 'border border-ice bg-white text-night hover:border-glacier/40 hover:bg-glacier/5'
          if (answered) {
            if (showFeedback) {
              if (isCorrect) cls = 'border-2 border-green-400 bg-green-50 text-green-700 font-semibold'
              else if (isSelected) cls = 'border-2 border-red-400 bg-red-50 text-red-600'
              else cls = 'border border-ice text-night/40'
            } else {
              cls = isSelected
                ? 'border-2 border-glacier bg-glacier/10 text-glacier font-semibold'
                : 'border border-ice text-night/40'
            }
          }
          return (
            <button
              key={opt}
              disabled={!!answered}
              onClick={() => onAnswer(q.id, opt)}
              className={`flex-1 py-2.5 rounded-xl text-sm transition-colors ${cls}`}
            >
              {opt === 'true' ? 'Verdadero' : 'Falso'}
            </button>
          )
        })}
      </div>
    </div>
  )
}

// ─── Practice Block ───────────────────────────────────────────────────────────

function PracticeBlock({
  block,
  onComplete,
}: {
  block: MockBlock
  onComplete: () => void
}) {
  const exercises = block.exercises ?? []
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const allAnswered = exercises.length > 0 && exercises.every(ex => answers[ex.id] !== undefined)

  function handleAnswer(id: string, ans: string) {
    setAnswers(prev => ({ ...prev, [id]: ans }))
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <h3 className="font-heading font-bold text-night text-lg">Práctica y ejercicios</h3>
        <span className="text-sm text-night/50">
          {Object.keys(answers).length}/{exercises.length} respondidos
        </span>
      </div>

      {exercises.map((ex, i) => (
        <div key={ex.id} className="bg-white rounded-2xl border border-ice p-4 flex flex-col gap-3">
          <p className="text-xs text-night/40 font-medium">Ejercicio {i + 1} de {exercises.length}</p>
          {ex.type === 'multiple_choice' && (
            <MultipleChoiceQuestion
              q={ex}
              answered={answers[ex.id]}
              onAnswer={handleAnswer}
              showFeedback
            />
          )}
          {ex.type === 'fill_blank' && (
            <FillBlankQuestion
              q={ex}
              answered={answers[ex.id]}
              onAnswer={handleAnswer}
              showFeedback
            />
          )}
          {ex.type === 'true_false' && (
            <TrueFalseQuestion
              q={ex}
              answered={answers[ex.id]}
              onAnswer={handleAnswer}
              showFeedback
            />
          )}
        </div>
      ))}

      <button
        disabled={!allAnswered}
        onClick={onComplete}
        className={`w-full py-3 rounded-xl font-semibold transition-colors flex items-center justify-center gap-2 ${
          allAnswered
            ? 'bg-glacier text-white hover:bg-glacier/90'
            : 'bg-ice text-night/30 cursor-not-allowed'
        }`}
      >
        Continuar
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  )
}

// ─── Simulation Block ─────────────────────────────────────────────────────────

function SimulationBlock({
  block,
  onComplete,
  level = 'A1',
}: {
  block: MockBlock
  onComplete: () => void
  level?: CEFRLevel
}) {
  const turns = block.turns ?? []
  const totalTurns = block.totalTurns ?? turns.length
  const [currentTurn, setCurrentTurn] = useState(0)
  const [messages, setMessages] = useState<{ speaker: 'character' | 'student'; text: string }[]>([
    { speaker: 'character', text: turns[0]?.text ?? '' },
  ])
  const [input, setInput] = useState('')
  const [finished, setFinished] = useState(false)
  const [correcting, setCorrecting] = useState(false)
  const [correction, setCorrection] = useState<import('../../lib/ai/grammar').GrammarCorrection | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  function scrollToBottom() {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  function handleSend() {
    if (!input.trim()) return
    const userMsg = { speaker: 'student' as const, text: input.trim() }
    const nextMessages = [...messages, userMsg]
    setMessages(nextMessages)
    setInput('')

    const nextTurnIdx = currentTurn + 1
    const nextCharTurn = turns[nextTurnIdx + 1]
    if (nextTurnIdx < turns.length - 1 && nextCharTurn) {
      setCurrentTurn(nextTurnIdx + 1)
      setTimeout(() => {
        setMessages(prev => [...prev, { speaker: 'character', text: nextCharTurn.text }])
        scrollToBottom()
      }, 600)
    } else {
      setFinished(true)
    }
  }

  async function handleShowCorrections() {
    setCorrecting(true)
    try {
      const studentText = messages
        .filter(m => m.speaker === 'student')
        .map(m => m.text)
        .join(' ')
      const { correctGrammar } = await import('../../lib/ai/grammar')
      const result = await correctGrammar(studentText, level)
      setCorrection(result)
    } catch {
      onComplete()
    } finally {
      setCorrecting(false)
    }
  }

  const isStudentTurn = !finished && currentTurn < turns.length && turns[currentTurn]?.speaker === 'student'
  const studentTurnCount = messages.filter(m => m.speaker === 'student').length

  if (correction) {
    return (
      <div className="flex flex-col gap-4">
        <div className={`rounded-2xl p-4 text-center ${correction.score >= 70 ? 'bg-glacier/10 border border-glacier/30' : 'bg-amber-50 border border-amber-200'}`}>
          <p className={`text-3xl font-heading font-bold ${correction.score >= 70 ? 'text-glacier' : 'text-amber-600'}`}>
            {correction.score}/100
          </p>
          <p className="text-sm text-night/70 mt-1">{correction.overallFeedback}</p>
        </div>

        {correction.errors.length === 0 ? (
          <div className="bg-green-50 rounded-2xl p-4 text-center border border-green-200">
            <p className="text-green-700 font-semibold text-lg">¡Sin errores! 🎉</p>
            <p className="text-green-600 text-sm mt-1">Excelente trabajo en la simulación.</p>
          </div>
        ) : (
          <>
            <p className="text-xs font-semibold text-night/40 uppercase tracking-wide">
              Correcciones ({correction.errors.length})
            </p>
            {correction.errors.map((err, i) => (
              <div key={i} className="bg-white rounded-2xl border border-ice p-4 flex flex-col gap-2">
                <span className={`self-start text-xs px-2 py-0.5 rounded-full font-medium ${
                  err.type === 'grammar' ? 'bg-red-100 text-red-600' :
                  err.type === 'vocabulary' ? 'bg-purple-100 text-purple-600' :
                  'bg-amber-100 text-amber-600'
                }`}>{err.type}</span>
                <p className="text-red-500 text-sm line-through">{err.original}</p>
                <p className="text-green-600 font-semibold text-sm">{err.correction}</p>
                <p className="text-xs text-night/60 leading-relaxed">{err.explanation}</p>
              </div>
            ))}
          </>
        )}

        <button
          onClick={onComplete}
          className="w-full py-3 rounded-xl bg-glacier text-white font-semibold hover:bg-glacier/90 transition-colors flex items-center justify-center gap-2"
        >
          Continuar
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-heading font-bold text-night text-lg">Simulación</h3>
          <p className="text-sm text-night/50">{block.character} — {block.characterRole}</p>
        </div>
        <span className="text-sm text-night/50 bg-ice px-3 py-1 rounded-full">
          Turno {studentTurnCount} de {Math.floor(totalTurns / 2)}
        </span>
      </div>

      {/* Chat messages */}
      <div className="bg-white rounded-2xl border border-ice min-h-48 p-3 flex flex-col gap-3 max-h-80 overflow-y-auto">
        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-2 ${msg.speaker === 'student' ? 'flex-row-reverse' : ''}`}>
            {msg.speaker === 'character' && (
              <div className="w-8 h-8 rounded-full bg-glacier flex items-center justify-center text-white text-xs font-bold shrink-0">
                {block.character?.[0] ?? 'C'}
              </div>
            )}
            <div className={`max-w-xs rounded-2xl px-3 py-2 text-sm leading-relaxed ${
              msg.speaker === 'character'
                ? 'bg-ice text-night rounded-tl-none'
                : 'bg-glacier text-white rounded-tr-none'
            }`}>
              <p>{msg.text}</p>
              {msg.speaker === 'character' && (
                <button className="mt-1 text-glacier/70 hover:text-glacier" aria-label="Escuchar">
                  <Volume2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input row */}
      {!finished && (
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            disabled={!isStudentTurn}
            placeholder={isStudentTurn ? 'Escribe tu respuesta...' : 'Esperando...'}
            className="flex-1 px-3 py-2.5 rounded-xl border border-ice text-sm outline-none focus:border-glacier focus:ring-1 focus:ring-glacier/30 disabled:bg-snow disabled:text-night/30 transition-colors"
            onKeyDown={e => { if (e.key === 'Enter') handleSend() }}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || !isStudentTurn}
            className="px-4 py-2.5 rounded-xl bg-glacier text-white disabled:opacity-40 hover:bg-glacier/90 transition-colors"
            aria-label="Enviar"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      )}

      {finished && !correction && (
        <button
          onClick={handleShowCorrections}
          disabled={correcting}
          className="w-full py-3 rounded-xl bg-glacier text-white font-semibold hover:bg-glacier/90 disabled:opacity-60 transition-colors flex items-center justify-center gap-2"
        >
          {correcting ? (
            <>
              <div className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
              Analizando con IA...
            </>
          ) : (
            <>
              Ver correcciones
              <Sparkles className="w-4 h-4" />
            </>
          )}
        </button>
      )}
    </div>
  )
}

// ─── Writing Block ────────────────────────────────────────────────────────────

function WritingBlock({
  onComplete,
  writingPrompt,
  writingHints,
  level = 'A1',
}: {
  onComplete: () => void
  writingPrompt?: string
  writingHints?: string[]
  level?: CEFRLevel
}) {
  const [text, setText] = useState('')
  const [correcting, setCorrecting] = useState(false)
  const [correction, setCorrection] = useState<import('../../lib/ai/grammar').GrammarCorrection | null>(null)
  const [rewriteMap, setRewriteMap] = useState<Record<number, string>>({})
  const minWords = 30

  const wordCount = text.trim().split(/\s+/).filter(Boolean).length
  const canSubmit = wordCount >= minWords && !correction && !correcting

  async function handleSubmit() {
    setCorrecting(true)
    try {
      const { correctGrammar } = await import('../../lib/ai/grammar')
      const result = await correctGrammar(text, level)
      setCorrection(result)
    } catch {
      // If AI fails, let user continue anyway
      onComplete()
    } finally {
      setCorrecting(false)
    }
  }

  const allRewritten = correction
    ? correction.errors.every((_, i) => (rewriteMap[i] ?? '').trim().length > 0)
    : false

  return (
    <div className="flex flex-col gap-4">
      <h3 className="font-heading font-bold text-night text-lg">Producción escrita</h3>

      <div className="bg-ice rounded-2xl p-4">
        <p className="text-xs font-semibold text-glacier uppercase tracking-wide mb-2">Instrucción</p>
        <p className="text-night text-sm leading-relaxed">
          {writingPrompt ?? 'Escribe un texto en inglés de al menos ' + minWords + ' palabras sobre el tema de hoy.'}
        </p>
        {writingHints && writingHints.length > 0 && (
          <div className="mt-3 flex flex-col gap-1">
            <p className="text-xs font-semibold text-night/40 uppercase tracking-wide">Pistas</p>
            {writingHints.map((h, i) => (
              <p key={i} className="text-xs text-night/60 leading-relaxed">· {h}</p>
            ))}
          </div>
        )}
      </div>

      {!correction ? (
        <>
          <div className="flex items-center gap-2 text-xs text-night/50">
            <div className={`w-2 h-2 rounded-full ${wordCount >= minWords ? 'bg-green-400' : 'bg-night/20'}`} />
            <span>Mínimo {minWords} palabras: {wordCount} / {minWords}</span>
          </div>

          <textarea
            value={text}
            onChange={e => setText(e.target.value)}
            rows={6}
            placeholder="Write your text here in English..."
            className="w-full px-4 py-3 rounded-2xl border border-ice text-sm text-night leading-relaxed outline-none focus:border-glacier focus:ring-1 focus:ring-glacier/30 resize-none bg-white"
          />

          <button
            disabled={!canSubmit || correcting}
            onClick={handleSubmit}
            className={`w-full py-3 rounded-xl font-semibold transition-colors flex items-center justify-center gap-2 ${
              canSubmit && !correcting
                ? 'bg-glacier text-white hover:bg-glacier/90'
                : 'bg-ice text-night/30 cursor-not-allowed'
            }`}
          >
            {correcting ? (
              <>
                <div className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                Corrigiendo con IA...
              </>
            ) : (
              <>
                Enviar y corregir
                <Sparkles className="w-4 h-4" />
              </>
            )}
          </button>
        </>
      ) : (
        <div className="flex flex-col gap-4">
          {/* Score */}
          <div className={`rounded-2xl p-4 text-center ${correction.score >= 70 ? 'bg-glacier/10 border border-glacier/30' : 'bg-amber-50 border border-amber-200'}`}>
            <p className={`text-3xl font-heading font-bold ${correction.score >= 70 ? 'text-glacier' : 'text-amber-600'}`}>
              {correction.score}/100
            </p>
            <p className="text-sm text-night/70 mt-1">{correction.overallFeedback}</p>
          </div>

          {/* Original text */}
          <div className="bg-white rounded-2xl border border-ice p-4">
            <p className="text-xs font-semibold text-night/40 uppercase tracking-wide mb-2">Tu texto</p>
            <p className="text-sm text-night leading-relaxed whitespace-pre-wrap">{text}</p>
          </div>

          {/* Corrected version */}
          {!correction.isCorrect && (
            <div className="bg-green-50 rounded-2xl border border-green-200 p-4">
              <p className="text-xs font-semibold text-green-600 uppercase tracking-wide mb-2">Versión corregida</p>
              <p className="text-sm text-green-800 leading-relaxed whitespace-pre-wrap">{correction.correctedText}</p>
            </div>
          )}

          {/* Individual errors */}
          {correction.errors.length > 0 && (
            <>
              <p className="text-xs font-semibold text-night/40 uppercase tracking-wide">
                Errores encontrados ({correction.errors.length})
              </p>
              {correction.errors.map((err, i) => (
                <div key={i} className="bg-white rounded-2xl border border-ice p-4 flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      err.type === 'grammar' ? 'bg-red-100 text-red-600' :
                      err.type === 'vocabulary' ? 'bg-purple-100 text-purple-600' :
                      'bg-amber-100 text-amber-600'
                    }`}>{err.type}</span>
                  </div>
                  <p className="text-red-500 text-sm line-through">{err.original}</p>
                  <p className="text-green-600 font-semibold text-sm">{err.correction}</p>
                  <p className="text-xs text-night/60 leading-relaxed">{err.explanation}</p>
                  <div className="mt-1">
                    <p className="text-xs text-night/50 mb-1">Practica: reescribe la corrección</p>
                    <input
                      type="text"
                      value={rewriteMap[i] ?? ''}
                      onChange={e => setRewriteMap(prev => ({ ...prev, [i]: e.target.value }))}
                      placeholder={err.correction}
                      className="w-full px-3 py-2 rounded-xl border border-ice text-sm outline-none focus:border-glacier focus:ring-1 focus:ring-glacier/30"
                    />
                  </div>
                </div>
              ))}
            </>
          )}

          <button
            disabled={correction.errors.length > 0 && !allRewritten}
            onClick={onComplete}
            className={`w-full py-3 rounded-xl font-semibold transition-colors flex items-center justify-center gap-2 ${
              correction.errors.length === 0 || allRewritten
                ? 'bg-glacier text-white hover:bg-glacier/90'
                : 'bg-ice text-night/30 cursor-not-allowed'
            }`}
          >
            Continuar
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  )
}

// ─── Evaluation Block ─────────────────────────────────────────────────────────

function EvaluationBlock({
  block,
  onComplete,
}: {
  block: MockBlock
  onComplete: () => void
}) {
  const questions = block.questions ?? []
  const [qIndex, setQIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [showResult, setShowResult] = useState(false)

  const currentQ = questions[qIndex]
  const currentAnswered = currentQ ? answers[currentQ.id] : undefined
  const isLast = qIndex === questions.length - 1

  function handleAnswer(id: string, ans: string) {
    setAnswers(prev => ({ ...prev, [id]: ans }))
  }

  function handleNext() {
    if (isLast) {
      setShowResult(true)
    } else {
      setQIndex(i => i + 1)
    }
  }

  // Result screen
  if (showResult) {
    const correctCount = questions.filter(q => {
      const a = answers[q.id] ?? ''
      return a.toLowerCase().trim() === (q.correctAnswer as string).toLowerCase().trim()
    }).length
    const total = questions.length
    const pct = Math.round((correctCount / total) * 100)
    const passed = pct >= 80

    const failed = questions.filter(q => {
      const a = answers[q.id] ?? ''
      return a.toLowerCase().trim() !== (q.correctAnswer as string).toLowerCase().trim()
    })

    return (
      <div className="flex flex-col gap-4">
        <div className={`rounded-2xl p-6 text-center flex flex-col gap-2 ${passed ? 'bg-gradient-to-br from-blue-500 to-cyan-400' : 'bg-ice'}`}>
          <p className={`text-4xl font-heading font-bold ${passed ? 'text-white' : 'text-night'}`}>
            {correctCount}/{total}
          </p>
          <p className={`text-2xl font-bold ${passed ? 'text-white' : 'text-night'}`}>
            {pct}%
          </p>
          {passed ? (
            <>
              <p className="text-white text-lg font-semibold mt-1">¡Aprobado! 🎉</p>
              <p className="text-white/80 text-sm">Superaste el 80% mínimo requerido</p>
            </>
          ) : (
            <>
              <p className="text-night text-lg font-semibold mt-1">No alcanzaste el 80%</p>
              <p className="text-night/60 text-sm">Necesitas repasar algunos temas</p>
            </>
          )}
        </div>

        {failed.length > 0 && (
          <div className="bg-white rounded-2xl border border-ice p-4 flex flex-col gap-3">
            <p className="text-sm font-semibold text-night">
              {passed ? 'Palabras que fallaste' : 'Temas a repasar'}
            </p>
            {failed.map(q => (
              <div key={q.id} className="flex flex-col gap-0.5">
                <p className="text-xs text-night/70">{q.prompt}</p>
                <p className="text-xs text-red-500">Tu respuesta: {answers[q.id]}</p>
                <p className="text-xs text-green-600 font-medium">Correcto: {q.correctAnswer as string}</p>
              </div>
            ))}
          </div>
        )}

        {passed && (
          <div className="bg-glacier/10 rounded-2xl border border-glacier/20 p-4">
            <p className="text-sm font-semibold text-glacier mb-1">Tu compromiso de hoy</p>
            <p className="text-sm text-night/70 leading-relaxed">
              Escucha la canción "Hello" de Adele y anota 3 palabras que ya conoces de la clase de hoy.
            </p>
          </div>
        )}

        <button
          onClick={() => passed ? onComplete() : undefined}
          className="w-full py-3 rounded-xl bg-glacier text-white font-semibold hover:bg-glacier/90 transition-colors flex items-center justify-center gap-2"
        >
          {passed ? 'Volver al inicio' : 'Repetir día'}
          <ChevronRight className="w-4 h-4" />
        </button>

        {!passed && (
          <button
            onClick={() => {
              setAnswers({})
              setQIndex(0)
              setShowResult(false)
            }}
            className="w-full py-3 rounded-xl border border-glacier/30 text-glacier font-semibold hover:bg-glacier/5 transition-colors flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            Intentar de nuevo
          </button>
        )}
      </div>
    )
  }

  if (!currentQ) return null

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h3 className="font-heading font-bold text-night text-lg">Evaluación final</h3>
        <span className="text-sm text-night/50 bg-ice px-3 py-1 rounded-full">
          Pregunta {qIndex + 1} de {questions.length}
        </span>
      </div>

      {/* Progress dots */}
      <div className="flex gap-1.5">
        {questions.map((_, i) => (
          <div
            key={i}
            className={`h-1.5 flex-1 rounded-full transition-colors ${
              i < qIndex ? 'bg-glacier' : i === qIndex ? 'bg-glacier/50' : 'bg-ice'
            }`}
          />
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-ice p-4">
        {currentQ.type === 'multiple_choice' && (
          <MultipleChoiceQuestion
            q={currentQ}
            answered={currentAnswered}
            onAnswer={handleAnswer}
            showFeedback={false}
          />
        )}
        {currentQ.type === 'fill_blank' && (
          <FillBlankQuestion
            q={currentQ}
            answered={currentAnswered}
            onAnswer={handleAnswer}
            showFeedback={false}
          />
        )}
        {currentQ.type === 'true_false' && (
          <TrueFalseQuestion
            q={currentQ}
            answered={currentAnswered}
            onAnswer={handleAnswer}
            showFeedback={false}
          />
        )}
      </div>

      <button
        disabled={!currentAnswered}
        onClick={handleNext}
        className={`w-full py-3 rounded-xl font-semibold transition-colors flex items-center justify-center gap-2 ${
          currentAnswered
            ? 'bg-glacier text-white hover:bg-glacier/90'
            : 'bg-ice text-night/30 cursor-not-allowed'
        }`}
      >
        {isLast ? 'Ver resultado' : 'Siguiente pregunta'}
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function ClasePage() {
  const { modulo = 'a1', dia = '1' } = useParams<{ modulo: string; dia: string }>()
  const navigate = useNavigate()
  const { showToast } = useToast()
  const { enrollmentId } = useAuth()

  // ─── State ───────────────────────────────────────────────────────────────────
  const [currentBlockIndex, setCurrentBlockIndex] = useState(0)
  const [completedBlocks, setCompletedBlocks] = useState<Set<number>>(new Set())
  const [showExitModal, setShowExitModal] = useState(false)
  const [paused, setPaused] = useState(false)
  const [selectedWord, setSelectedWord] = useState<Word | null>(null)
  const [fallbackWords, setFallbackWords] = useState<Word[]>([])

  // Curriculum day
  const [day, setDay] = useState<Day | null>(null)
  const [loadingDay, setLoadingDay] = useState(true)

  // AI-generated block content cache: index → partial MockBlock
  const [aiContent, setAiContent] = useState<Map<number, Partial<MockBlock>>>(new Map())
  const [generatingBlocks, setGeneratingBlocks] = useState<Set<number>>(new Set())

  // ─── Load day from curriculum ─────────────────────────────────────────────
  useEffect(() => {
    const dayId = `day-${modulo}-${dia}`
    setLoadingDay(true)
    setAiContent(new Map())
    setCurrentBlockIndex(0)
    setCompletedBlocks(new Set())
    getDay(dayId).then(d => {
      setDay(d)
      setLoadingDay(false)
    })
  }, [modulo, dia])

  // Fallback word list (for clickable words in input block)
  useEffect(() => {
    getWords(enrollmentId ?? 'enr-1')
      .then(words => setFallbackWords(words.filter(w => w.dayNumber === parseInt(dia, 10))))
  }, [dia])

  // ─── Base blocks from curriculum (or mock while loading) ─────────────────
  const baseBlocks: MockBlock[] = useMemo(() => {
    if (!day) return MOCK_DAY1_BLOCKS
    return day.blocks.map(b => ({ type: b.type as BlockType, title: b.title }))
  }, [day])

  const total = baseBlocks.length

  // Current block merged with AI content
  const currentBlock: MockBlock = {
    ...baseBlocks[currentBlockIndex],
    ...aiContent.get(currentBlockIndex),
  }

  // ─── Generate AI content when block becomes current ───────────────────────
  useEffect(() => {
    if (!day || loadingDay) return
    if (aiContent.has(currentBlockIndex)) return  // already generated

    const block = baseBlocks[currentBlockIndex]
    if (!block) return

    const AI_BLOCK_TYPES: BlockType[] = ['input', 'vocabulary', 'phrasal_verbs', 'grammar', 'practice', 'simulation', 'writing', 'evaluation']
    if (!AI_BLOCK_TYPES.includes(block.type)) return

    const idx = currentBlockIndex
    const level = modulo.toUpperCase() as CEFRLevel

    setGeneratingBlocks(prev => new Set([...prev, idx]))

    async function generate() {
      let content: Partial<MockBlock> = {}
      try {
        if (block.type === 'input') {
          const result = await generateBlockInput(day!.topic, day!.grammarFocus, level)
          content = { text: result.text, inputType: result.inputType }

        } else if (block.type === 'vocabulary' || block.type === 'phrasal_verbs') {
          const result = await generateBlockVocabulary(day!.topic, level, 8)
          const words: Word[] = result.map((w, i) => ({
            id: `ai-word-${idx}-${i}`,
            word: w.word,
            translation: w.translation,
            type: block.type === 'phrasal_verbs' ? 'phrasal_verb' : 'professional',
            level,
            moduleId: `mod-${modulo}`,
            dayNumber: parseInt(dia, 10),
            ipa: w.ipa,
            approximatePronunciation: w.approximatePronunciation,
            exampleSentence: w.exampleSentence,
            exampleTranslation: w.exampleTranslation,
            tipLearn: w.tipLearn,
            trap: w.trap,
          }))
          content = { words }

        } else if (block.type === 'grammar') {
          const result = await generateBlockGrammar(day!.topic, day!.grammarFocus, level)
          content = {
            discoveryQuestion: result.discoveryQuestion,
            explanation: result.explanation,
            examples: result.examples,
          }

        } else if (block.type === 'practice') {
          const result = await generateBlockPractice(day!.topic, day!.grammarFocus, level, 4)
          content = { exercises: result }

        } else if (block.type === 'simulation') {
          const result = await generateBlockSimulation(day!.topic, level)
          content = {
            character: result.character,
            characterRole: result.characterRole,
            turns: result.turns,
            totalTurns: result.turns.length,
          }

        } else if (block.type === 'writing') {
          const result = await generateBlockWriting(day!.topic, level)
          content = { writingPrompt: result.prompt, writingHints: result.hints }

        } else if (block.type === 'evaluation') {
          const result = await generateBlockPractice(day!.topic, day!.grammarFocus, level, 5)
          content = { questions: result }
        }
      } catch (err) {
        console.error('AI block generation failed:', err)
        showToast('No se pudo generar el contenido con IA. Verifica tu conexión.', 'error')
      }

      setAiContent(prev => new Map(prev).set(idx, content))
      setGeneratingBlocks(prev => { const s = new Set(prev); s.delete(idx); return s })
    }

    generate()
  }, [currentBlockIndex, day, loadingDay]) // eslint-disable-line react-hooks/exhaustive-deps

  // ─── Handlers ─────────────────────────────────────────────────────────────
  function handleBlockComplete() {
    const updated = new Set(completedBlocks)
    updated.add(currentBlockIndex)
    setCompletedBlocks(updated)

    const isLastBlock = currentBlockIndex >= total - 1

    if (!isLastBlock) {
      setCurrentBlockIndex(i => i + 1)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
      // Last block — save day completion to Supabase
      const dayId = `day-${modulo}-${dia}`
      if (enrollmentId) {
        completeDay(enrollmentId, dayId).catch(err =>
          console.error('Failed to save day completion:', err)
        )
      }
      showToast('¡Día completado! +50 XP', 'success')
      setTimeout(() => navigate('/ruta'), 1500)
    }
  }

  function handleWordClick(wordStr: string) {
    const wordList = currentBlock.words ?? fallbackWords
    const found = wordList.find(w => w.word.toLowerCase() === wordStr.toLowerCase())
    if (found) {
      setSelectedWord(found)
    } else {
      showToast(`"${wordStr}" no está en el vocabulario de hoy`, 'info')
    }
  }

  function handleWordClickDirect(word: Word) {
    setSelectedWord(word)
  }

  function handleSaveWord(word: Word) {
    showToast(`Palabra guardada: "${word.word}"`, 'success')
    setSelectedWord(null)
  }

  function handleExit() {
    navigate('/ruta')
  }

  // Progress info
  const displayPct = Math.round((completedBlocks.size / total) * 100)

  const levelLabel = modulo.toUpperCase()
  const diaNum = parseInt(dia, 10)

  return (
    <div className="min-h-screen flex flex-col bg-snow relative">

      {/* ─── Sticky Header ─── */}
      <header className="sticky top-0 z-30 bg-white border-b border-ice shadow-sm">
        <div className="max-w-2xl mx-auto px-4">

          {/* Top row */}
          <div className="flex items-center justify-between h-14 gap-3">
            {/* Brand */}
            <span className="font-heading font-bold text-glacier text-base shrink-0">
              FrizzSpeak
            </span>

            {/* Context */}
            <div className="flex-1 min-w-0 text-center">
              <p className="text-xs text-night/50 font-medium truncate">
                Inglés · {levelLabel} · Día {diaNum} · Bloque {currentBlockIndex + 1} de {total}
              </p>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => setPaused(p => !p)}
                className="w-8 h-8 flex items-center justify-center rounded-xl border border-ice text-night/60 hover:text-night hover:bg-snow transition-colors"
                aria-label={paused ? 'Reanudar' : 'Pausar'}
              >
                {paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
              </button>
              <button
                onClick={() => setShowExitModal(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-ice text-night/60 hover:text-night hover:bg-snow transition-colors text-sm font-medium"
              >
                <X className="w-3.5 h-3.5" />
                Salir
              </button>
            </div>
          </div>

          {/* Progress bar */}
          <div className="pb-2.5 flex flex-col gap-1">
            <div className="h-1.5 bg-ice rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${displayPct}%`,
                  background: 'linear-gradient(135deg, #1E88FF, #22D3EE)',
                }}
              />
            </div>
            <p className="text-xs text-night/40 text-right">
              {completedBlocks.size}/{total} bloques
            </p>
          </div>
        </div>
      </header>

      {/* ─── Block step bar ─── */}
      <div className="sticky top-[88px] z-20 bg-white/90 backdrop-blur-sm border-b border-ice py-3 px-4">
        <div className="max-w-2xl mx-auto">
          <BlockStepBar
            total={total}
            current={currentBlockIndex}
            completed={completedBlocks}
          />
        </div>
      </div>

      {/* ─── Main content ─── */}
      <main className="flex-1 py-6 pb-28">
        <div className="max-w-2xl mx-auto px-4">

          {/* Block title */}
          <div className="mb-5">
            <p className="text-xs text-night/40 font-medium uppercase tracking-wide mb-0.5">
              Bloque {currentBlockIndex + 1}
            </p>
            <h2 className="font-heading font-bold text-night text-xl">
              {currentBlock.title}
            </h2>
          </div>

          {/* AI content loading state */}
          {generatingBlocks.has(currentBlockIndex) ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <div className="w-10 h-10 rounded-full border-2 border-glacier border-t-transparent animate-spin" />
              <div className="text-center">
                <p className="text-night font-semibold text-sm">Preparando tu clase con IA</p>
                <p className="text-night/50 text-xs mt-1">Esto solo tarda unos segundos...</p>
              </div>
            </div>
          ) : (
            <>
              {/* Block content */}
              {currentBlock.type === 'commitment_review' && (
                <CommitmentReviewBlock onComplete={handleBlockComplete} />
              )}

              {currentBlock.type === 'flashcard_review' && (
                <FlashcardReviewBlock onComplete={handleBlockComplete} />
              )}

              {currentBlock.type === 'input' && (
                <InputBlock
                  block={currentBlock}
                  onComplete={handleBlockComplete}
                  onWordClick={handleWordClick}
                />
              )}

              {(currentBlock.type === 'vocabulary' || currentBlock.type === 'phrasal_verbs') && (
                <VocabularyBlock
                  words={currentBlock.words ?? fallbackWords}
                  onComplete={handleBlockComplete}
                  onSaveWord={handleSaveWord}
                  onWordClick={handleWordClickDirect}
                />
              )}

              {currentBlock.type === 'grammar' && (
                <GrammarBlock block={currentBlock} onComplete={handleBlockComplete} />
              )}

              {currentBlock.type === 'practice' && (
                <PracticeBlock block={currentBlock} onComplete={handleBlockComplete} />
              )}

              {currentBlock.type === 'simulation' && (
                <SimulationBlock block={currentBlock} onComplete={handleBlockComplete} level={modulo.toUpperCase() as CEFRLevel} />
              )}

              {currentBlock.type === 'writing' && (
                <WritingBlock
                  onComplete={handleBlockComplete}
                  writingPrompt={currentBlock.writingPrompt}
                  writingHints={currentBlock.writingHints}
                  level={modulo.toUpperCase() as CEFRLevel}
                />
              )}

              {currentBlock.type === 'evaluation' && (
                <EvaluationBlock block={currentBlock} onComplete={handleBlockComplete} />
              )}
            </>
          )}
        </div>
      </main>

      {/* ─── Pause overlay ─── */}
      {paused && (
        <div className="fixed inset-0 z-40 bg-black/60 flex items-center justify-center">
          <div className="bg-white rounded-2xl p-8 flex flex-col items-center gap-4 shadow-2xl max-w-sm mx-4 w-full">
            <div className="w-16 h-16 rounded-full bg-glacier/10 flex items-center justify-center">
              <Pause className="w-8 h-8 text-glacier" />
            </div>
            <h3 className="font-heading font-bold text-night text-xl">Pausa</h3>
            <p className="text-night/60 text-sm text-center">
              Tu progreso está guardado. Toma el tiempo que necesites.
            </p>
            <button
              onClick={() => setPaused(false)}
              className="w-full py-3 rounded-xl bg-glacier text-white font-semibold hover:bg-glacier/90 transition-colors flex items-center justify-center gap-2"
            >
              <Play className="w-4 h-4" />
              Reanudar
            </button>
            <button
              onClick={() => setShowExitModal(true)}
              className="text-sm text-night/50 hover:text-night transition-colors"
            >
              Salir de la clase
            </button>
          </div>
        </div>
      )}

      {/* ─── Word Panel ─── */}
      {selectedWord && (
        <WordPanel
          word={selectedWord}
          onClose={() => setSelectedWord(null)}
          onSave={handleSaveWord}
        />
      )}

      {/* ─── Exit modal ─── */}
      {showExitModal && (
        <ExitConfirmModal
          onCancel={() => setShowExitModal(false)}
          onConfirm={handleExit}
        />
      )}
    </div>
  )
}
