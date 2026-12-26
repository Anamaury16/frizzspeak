import { useState, useEffect, useRef, useMemo } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  CheckCircle2,
  X,
  Pause,
  Play,
  ChevronRight,
  BookOpen,
  Send,
  RotateCcw,
  AlertTriangle,
  Star,
  Sparkles,
  Lightbulb,
} from 'lucide-react'
import { ExitConfirmModal } from '../../components/layout/FocusLayout'
import AudioPlayer from '../../components/ui/AudioPlayer'
import { useToast } from '../../contexts/ToastContext'
import { useAuth, useEnrollment } from '../../contexts/AuthContext'
import { assignDayTask, getTasks } from '../../services/tasks'
import Translation from '../../components/ui/Translation'
import { getSavedWordIds, saveWords, wordIdFor } from '../../services/words'
import { getDueCards, rateCard } from '../../services/flashcards'
import { describeInterval, nextSchedule } from '../../lib/srs'
import { getDay } from '../../services/curriculum'
import { sendChatMessage } from '../../lib/ai/chat'
import { getLessonRecord, saveLessonContent, saveStudentWork, type StudentWork } from '../../services/lessons'
import {
  blockedByTasks, completeDay, getModuleProgress, logStudyMinutes, QUIZ_PASSING_SCORE, saveBlockProgress, saveQuizAttempt,
} from '../../services/progress'
import { cleanQuestions, isCorrectAnswer, type SimpleQuestion } from '../../lib/grading'
import { clearLessonCache, readLessonCache, writeLessonCache } from '../../lib/lessonCache'
import type { Word, Day, CEFRLevel, Flashcard, QuizAnswer, SpanishHelpLevel, SRSRating, Task } from '../../types'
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

type ExerciseQuestion = SimpleQuestion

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
  structure?: { label: string; pattern: string; example: string }[]
  whenToUse?: string[]
  commonMistakes?: { wrong: string; right: string; why: string }[]
  tip?: string
  exercises?: ExerciseQuestion[]
  character?: string
  characterRole?: string
  scenario?: string
  turns?: SimulationTurn[]
  questions?: ExerciseQuestion[]
  words?: Word[]
  writingPrompt?: string
  writingHints?: string[]
}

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

// ─── Botón de guardar palabra ─────────────────────────────────────────────────

function SaveWordButton({ saved, onSave, full = false }: { saved: boolean; onSave: () => void; full?: boolean }) {
  const size = full ? 'w-4 h-4' : 'w-3.5 h-3.5'
  return (
    <button
      onClick={e => { e.stopPropagation(); if (!saved) onSave() }}
      disabled={saved}
      aria-pressed={saved}
      className={`flex items-center justify-center gap-1.5 font-semibold rounded-xl transition-colors disabled:cursor-default ${
        full ? 'w-full py-2.5 text-sm' : 'mt-1 self-start text-xs px-3 py-1.5'
      } ${
        saved
          ? 'bg-amber-50 text-amber-600 border border-amber-200'
          : full
            ? 'bg-glacier text-white hover:bg-glacier/90'
            : 'text-glacier border border-glacier/30 hover:bg-glacier/10'
      }`}
    >
      <Star className={`${size} ${saved ? 'fill-amber-400 text-amber-500' : ''}`} />
      {saved ? 'Guardada' : 'Guardar palabra'}
    </button>
  )
}

// ─── Word Panel ───────────────────────────────────────────────────────────────

function WordPanel({
  word,
  saved,
  onClose,
  onSave,
}: {
  word: Word
  saved: boolean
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
          <AudioPlayer text={word.word} label="Escuchar" compact />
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
          <SaveWordButton saved={saved} onSave={() => onSave(word)} full />
        </div>
      </div>
    </>
  )
}

// ─── Commitment Review Block ──────────────────────────────────────────────────

function CommitmentReviewBlock({ previousDay, onComplete }: { previousDay: Day | null; onComplete: () => void }) {
  const { id: enrollmentId } = useEnrollment()
  const [tasks, setTasks] = useState<Task[]>([])

  useEffect(() => {
    let cancelled = false
    getTasks(enrollmentId, 'pending').then(t => { if (!cancelled) setTasks(t) }).catch(console.error)
    return () => { cancelled = true }
  }, [enrollmentId])

  return (
    <div className="flex flex-col gap-4">
      <div className="bg-white rounded-2xl border border-ice p-5 flex flex-col gap-3">
        <div className="flex items-center gap-2 text-glacier">
          <BookOpen className="w-5 h-5" />
          <h3 className="font-heading font-bold text-night text-lg">
            {previousDay ? 'Antes de empezar' : '¡Bienvenido a tu primer día!'}
          </h3>
        </div>
        {previousDay ? (
          <div className="flex flex-col gap-3">
            <p className="text-sm text-night/60">
              En la clase anterior viste <strong className="text-night">{previousDay.title}</strong>. ¿Ya te sale bien esto?
            </p>
            <ul className="flex flex-col gap-2">
              {previousDay.objectives.map(o => (
                <li key={o} className="flex items-start gap-2 text-sm text-night/80">
                  <CheckCircle2 className="w-4 h-4 text-glacier shrink-0 mt-0.5" />
                  {o}
                </li>
              ))}
            </ul>
            <p className="text-xs text-night/50">Si algo se te olvidó, puedes repetir ese día desde Mi ruta.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3 items-center py-4 text-center">
            <div className="text-4xl">🌱</div>
            <p className="text-night/70 text-sm leading-relaxed">
              Avanza a tu ritmo: lo que completes queda guardado y puedes retomarlo después.
            </p>
          </div>
        )}
      </div>
      {tasks.length > 0 && (
        <div className="bg-amber-50 rounded-2xl border border-amber-200 p-4">
          <p className="text-sm font-semibold text-amber-700 mb-1">
            {tasks.length === 1 ? 'Tienes una tarea pendiente' : `Tienes ${tasks.length} tareas pendientes`}
          </p>
          <ul className="text-sm text-night/70 list-disc pl-5">
            {tasks.slice(0, 3).map(t => <li key={t.id}>{t.title}</li>)}
          </ul>
          <p className="text-xs text-night/50 mt-2">Puedes hacerlas cuando quieras desde Mis tareas.</p>
        </div>
      )}
      <button
        onClick={onComplete}
        className="w-full py-3 rounded-xl bg-glacier text-white font-semibold hover:bg-glacier/90 transition-colors flex items-center justify-center gap-2"
      >
        Comenzar el día
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  )
}

// ─── Flashcard Review Block ───────────────────────────────────────────────────

const MAX_REVIEW_CARDS = 10

const RATINGS: { rating: SRSRating; label: string; className: string }[] = [
  { rating: 'again', label: 'Otra vez', className: 'bg-red-50 text-red-500 border border-red-200 hover:bg-red-100' },
  { rating: 'good', label: 'Bien', className: 'bg-glacier/10 text-glacier border border-glacier/30 hover:bg-glacier/20' },
  { rating: 'easy', label: 'Fácil', className: 'bg-green-50 text-green-600 border border-green-200 hover:bg-green-100' },
]

function FlashcardReviewBlock({ onComplete }: { onComplete: () => void }) {
  const { id: enrollmentId } = useEnrollment()
  const { showToast } = useToast()
  const [cards, setCards] = useState<Flashcard[] | null>(null)
  const [cardIndex, setCardIndex] = useState(0)
  const [isFlipped, setIsFlipped] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let cancelled = false
    getDueCards(enrollmentId)
      .then(due => { if (!cancelled) setCards(due.slice(0, MAX_REVIEW_CARDS)) })
      .catch(err => {
        console.error(err)
        if (!cancelled) setCards([])
      })
    return () => { cancelled = true }
  }, [enrollmentId])

  if (!cards) {
    return (
      <div className="flex justify-center py-16">
        <div className="w-10 h-10 rounded-full border-2 border-glacier border-t-transparent animate-spin" />
      </div>
    )
  }

  const total = cards.length
  const card = cards[cardIndex]

  async function handleRate(rating: SRSRating) {
    setSaving(true)
    try {
      await rateCard(card, rating)
      setCardIndex(i => i + 1)
      setIsFlipped(false)
    } catch (err) {
      console.error(err)
      showToast('No pudimos guardar tu respuesta', 'error')
    } finally {
      setSaving(false)
    }
  }

  if (!card) {
    return (
      <div className="flex flex-col gap-4">
        <div className="bg-white rounded-2xl border border-ice p-6 text-center flex flex-col gap-3">
          <div className="text-4xl">{total > 0 ? '🎉' : '🗂️'}</div>
          <h3 className="font-heading font-bold text-night text-lg">
            {total > 0 ? '¡Repaso completado!' : 'Sin tarjetas pendientes'}
          </h3>
          <p className="text-night/60 text-sm">
            {total > 0
              ? `Revisaste ${total} ${total === 1 ? 'tarjeta' : 'tarjetas'}. ¡Buen trabajo!`
              : 'Las palabras que aprendas en clase aparecerán aquí para repasarlas.'}
          </p>
        </div>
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
      <p className="text-sm text-night/50">Tarjeta {cardIndex + 1} de {total}</p>

      {/* Card flip */}
      <button
        onClick={() => setIsFlipped(f => !f)}
        className="w-full min-h-40 rounded-2xl border-2 border-ice bg-white shadow-sm hover:shadow-md transition-all flex flex-col items-center justify-center gap-3 p-6 cursor-pointer focus:outline-none focus:ring-2 focus:ring-glacier/40"
      >
        {!isFlipped ? (
          <>
            <p className="text-3xl font-heading font-bold text-night">{card.front}</p>
            <p className="text-xs text-glacier font-mono">{card.word.ipa}</p>
            <p className="text-xs text-night/40 mt-2">Toca para ver la traducción</p>
          </>
        ) : (
          <>
            <p className="text-2xl font-semibold text-glacier">{card.back}</p>
            <p className="text-sm text-night/60 font-mono">{card.word.ipa}</p>
            <p className="text-xs text-night/40 mt-2">¿Cómo te fue?</p>
          </>
        )}
      </button>

      {isFlipped && (
        <div className="flex justify-center">
          <AudioPlayer key={card.id} text={card.word.word} label="Escuchar" compact />
        </div>
      )}

      {/* Rating buttons — only show when flipped */}
      {isFlipped && (
        <div className="grid grid-cols-3 gap-2">
          {RATINGS.map(r => (
            <button
              key={r.rating}
              onClick={() => void handleRate(r.rating)}
              disabled={saving}
              className={`flex flex-col items-center py-3 px-2 rounded-xl text-sm font-semibold transition-colors ${r.className}`}
            >
              <span>{r.label}</span>
              <span className="text-xs font-normal opacity-70">{describeInterval(nextSchedule(r.rating, card).interval)}</span>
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
          {showTranscript ? 'Ocultar texto' : 'Ver texto'}
        </button>
      </div>

      <AudioPlayer text={text} label={isDialogue ? 'Escucha el diálogo' : 'Escucha la lectura'} />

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
  savedIds,
  onWordClick,
}: {
  words: Word[]
  onComplete: () => void
  onSaveWord: (w: Word) => void
  savedIds: Set<string>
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
                  <AudioPlayer text={w.word} compact />
                  {viewed.has(w.id) && (
                    <CheckCircle2 className="w-5 h-5 text-glacier" />
                  )}
                </div>
              </div>

              <p className="text-night/70 font-medium text-sm"><Translation text={w.translation} /></p>

              <p className="text-xs text-night/50 italic">"{w.exampleSentence}"</p>

              {w.trap && (
                <div className="flex items-start gap-2 bg-amber-50 rounded-xl p-2.5 mt-1">
                  <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                  <p className="text-xs text-amber-700 leading-relaxed">{w.trap}</p>
                </div>
              )}

              <SaveWordButton saved={savedIds.has(w.id)} onSave={() => onSaveWord(w)} />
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
            <p className="text-xs text-night/50 italic"><Translation text={ex.translation} /></p>
            <div className="mt-1"><AudioPlayer text={ex.sentence} compact /></div>
          </div>
        ))}
      </div>

      {!revealed ? (
        <button
          onClick={() => setRevealed(true)}
          className="w-full py-3 rounded-xl border-2 border-glacier/30 text-glacier font-semibold hover:bg-glacier/5 transition-colors"
        >
          Ver la explicación
        </button>
      ) : (
        <GrammarRule block={block} />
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

/** La explicación completa de la gramática: regla, estructura, cuándo usarla y errores comunes. */
function GrammarRule({ block, compact = false }: { block: MockBlock; compact?: boolean }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="bg-ice rounded-2xl p-4 border border-glacier/20">
        <p className="text-xs font-semibold text-glacier uppercase tracking-wide mb-2">La regla</p>
        <p className="text-night text-sm leading-relaxed whitespace-pre-line">{block.explanation}</p>
      </div>

      {block.structure && block.structure.length > 0 && (
        <div className="bg-white rounded-2xl p-4 border border-ice">
          <p className="text-xs font-semibold text-glacier uppercase tracking-wide mb-2">Cómo se forma</p>
          <div className="flex flex-col gap-2.5">
            {block.structure.map((st, i) => (
              <div key={i} className="text-sm">
                <p className="text-night/50 text-xs font-semibold">{st.label}</p>
                <p className="font-mono text-night bg-snow rounded-lg px-2.5 py-1.5 mt-0.5">{st.pattern}</p>
                {st.example && <p className="text-night/70 italic mt-1">→ {st.example}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {!compact && block.whenToUse && block.whenToUse.length > 0 && (
        <div className="bg-white rounded-2xl p-4 border border-ice">
          <p className="text-xs font-semibold text-glacier uppercase tracking-wide mb-2">Cuándo se usa</p>
          <ul className="list-disc list-inside text-sm text-night/80 space-y-1">
            {block.whenToUse.map((w, i) => <li key={i}>{w}</li>)}
          </ul>
        </div>
      )}

      {block.commonMistakes && block.commonMistakes.length > 0 && (
        <div className="bg-white rounded-2xl p-4 border border-ice">
          <p className="text-xs font-semibold text-glacier uppercase tracking-wide mb-2">Errores comunes</p>
          <div className="flex flex-col gap-2.5">
            {block.commonMistakes.map((m, i) => (
              <div key={i} className="text-sm">
                <p><span className="text-red-500 line-through">{m.wrong}</span></p>
                <p className="text-green-700 font-semibold">✓ {m.right}</p>
                <p className="text-night/55 text-xs">{m.why}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {!compact && block.tip && (
        <div className="flex gap-2 bg-amber-50 rounded-2xl p-4 text-sm text-amber-800">
          <Lightbulb className="w-4 h-4 shrink-0 mt-0.5" />
          <p>{block.tip}</p>
        </div>
      )}
    </div>
  )
}

/** Pista antes de responder y explicación después. */
function QuestionHelp({ q, answered }: { q: ExerciseQuestion; answered?: string }) {
  const [showHint, setShowHint] = useState(false)
  if (!answered) {
    if (!q.hint) return null
    return showHint ? (
      <p className="text-xs text-amber-700 bg-amber-50 rounded-xl px-3 py-2 flex gap-1.5">
        <Lightbulb className="w-3.5 h-3.5 shrink-0 mt-0.5" /> {q.hint}
      </p>
    ) : (
      <button onClick={() => setShowHint(true)} className="self-start text-xs text-amber-600 font-semibold hover:underline flex items-center gap-1">
        <Lightbulb className="w-3.5 h-3.5" /> Ver pista
      </button>
    )
  }
  if (!q.explanation) return null
  const ok = isCorrectAnswer({ correctAnswer: String(q.correctAnswer) }, answered)
  return (
    <p className={`text-xs rounded-xl px-3 py-2 ${ok ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-700'}`}>
      <span className="font-semibold">{ok ? '¡Correcto! ' : 'Explicación: '}</span>
      {q.explanation}
    </p>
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
  const isCorrect = isCorrectAnswer(q, answered)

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
          Respuesta correcta: <span className="font-bold">{q.correctAnswer}</span>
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
  rule,
  onComplete,
}: {
  block: MockBlock
  /** La gramática del día, para repasarla mientras practica. */
  rule?: MockBlock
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

      {rule?.explanation && (
        <details className="bg-glacier/5 border border-glacier/15 rounded-2xl px-4 py-3">
          <summary className="text-sm font-semibold text-glacier cursor-pointer">📘 Recuerda la regla antes de responder</summary>
          <div className="mt-3"><GrammarRule block={rule} compact /></div>
        </details>
      )}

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
          <QuestionHelp q={ex} answered={answers[ex.id]} />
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
  onCorrected,
  level = 'A1',
  topic,
}: {
  block: MockBlock
  onComplete: () => void
  onCorrected?: (work: StudentWork) => void
  level?: CEFRLevel
  topic?: string
}) {
  const { settings } = useAuth()
  // El estudiante responde a cada intervención del personaje.
  // Las líneas del personaje son una guía: la IA responde a lo que dice el estudiante.
  const lines = (block.turns ?? []).filter(t => t.speaker === 'character' && t.text.trim()).map(t => t.text)
  const totalTurns = Math.max(1, lines.length)
  const [waiting, setWaiting] = useState(false)
  const [messages, setMessages] = useState<{ speaker: 'character' | 'student'; text: string }[]>([
    { speaker: 'character', text: lines[0] ?? '' },
  ])
  const [input, setInput] = useState('')
  const [finished, setFinished] = useState(false)
  const [correcting, setCorrecting] = useState(false)
  const [correction, setCorrection] = useState<import('../../lib/ai/grammar').GrammarCorrection | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [messages])

  async function handleSend() {
    const text = input.trim()
    if (!text || waiting || finished) return
    const history = [...messages, { speaker: 'student' as const, text }]
    setMessages(history)
    setInput('')
    const turnsDone = history.filter(m => m.speaker === 'student').length
    const closing = turnsDone >= totalTurns
    setWaiting(true)
    let reply = ''
    try {
      reply = await sendChatMessage({
        level,
        topic,
        messages: history.map(m => ({ role: m.speaker === 'character' ? 'assistant' : 'user', content: m.text })),
        roleplay: {
          character: block.character ?? 'Alex',
          characterRole: block.characterRole ?? '',
          scenario: block.scenario,
          guide: lines,
          closing,
        },
      })
      reply = reply.replace(/\[Correcci[oó]n:[^\]]*\]/gi, '').replace(/\s+/g, ' ').trim()
    } catch (err) {
      // Sin IA, sigue la conversación preparada.
      console.error('Simulación sin IA:', err)
      reply = closing ? '' : lines[turnsDone] ?? ''
    }
    if (reply) setMessages(prev => [...prev, { speaker: 'character', text: reply }])
    setWaiting(false)
    if (closing) setFinished(true)
  }

  async function handleShowCorrections() {
    setCorrecting(true)
    try {
      const studentText = messages
        .filter(m => m.speaker === 'student')
        .map(m => m.text)
        .join('\n')
      const { correctGrammar } = await import('../../lib/ai/grammar')
      const result = await correctGrammar(studentText, level, settings.spanishHelpLevel)
      setCorrection(result)
      onCorrected?.({ simulation: { messages, correction: result } })
    } catch {
      onComplete()
    } finally {
      setCorrecting(false)
    }
  }

  const isStudentTurn = !finished && !waiting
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
          {block.scenario && <p className="text-xs text-night/40 mt-0.5">{block.scenario}</p>}
        </div>
        <span className="text-sm text-night/50 bg-ice px-3 py-1 rounded-full">
          Turno {Math.min(studentTurnCount + 1, totalTurns)} de {totalTurns}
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
                <div className="mt-1.5"><AudioPlayer text={msg.text} compact /></div>
              )}
            </div>
          </div>
        ))}
        {waiting && (
          <p className="text-xs text-night/40 italic pl-10">{block.character ?? 'Tu compañero'} está escribiendo…</p>
        )}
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
  onCorrected,
  writingPrompt,
  writingHints,
  level = 'A1',
}: {
  onComplete: () => void
  onCorrected?: (work: StudentWork) => void
  writingPrompt?: string
  writingHints?: string[]
  level?: CEFRLevel
}) {
  const { settings } = useAuth()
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
      const result = await correctGrammar(text, level, settings.spanishHelpLevel)
      setCorrection(result)
      onCorrected?.({ writing: { text, correction: result } })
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
  onResult,
  onComplete,
}: {
  block: MockBlock
  onResult: (answers: QuizAnswer[], score: number) => void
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

  const failed = questions.filter(q => !isCorrectAnswer(q, answers[q.id]))
  const score = Math.round(((questions.length - failed.length) / questions.length) * 100)

  function handleNext() {
    if (isLast) {
      onResult(
        questions.map(q => ({
          prompt: q.prompt,
          answer: answers[q.id] ?? '',
          expected: q.correctAnswer,
          correct: isCorrectAnswer(q, answers[q.id]),
        })),
        score,
      )
      setShowResult(true)
    } else {
      setQIndex(i => i + 1)
    }
  }

  // Result screen
  if (showResult) {
    const total = questions.length
    const correctCount = total - failed.length
    const pct = score
    const passed = pct >= QUIZ_PASSING_SCORE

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
              {passed ? 'Lo que fallaste' : 'Temas a repasar'}
            </p>
            {failed.map(q => (
              <div key={q.id} className="flex flex-col gap-0.5">
                <p className="text-xs text-night/70">{q.prompt}</p>
                <p className="text-xs text-red-500">Tu respuesta: {answers[q.id]}</p>
                <p className="text-xs text-green-600 font-medium">Correcto: {q.correctAnswer}</p>
              </div>
            ))}
          </div>
        )}

        {passed && (
          <div className="bg-glacier/10 rounded-2xl border border-glacier/20 p-4">
            <p className="text-sm font-semibold text-glacier mb-1">Tu compromiso de hoy</p>
            <p className="text-sm text-night/70 leading-relaxed">
              Al terminar irás a tu tarea del día. Complétala para desbloquear la siguiente clase.
            </p>
          </div>
        )}

        {passed && (
          <button
            onClick={onComplete}
            className="w-full py-3 rounded-xl bg-glacier text-white font-semibold hover:bg-glacier/90 transition-colors flex items-center justify-center gap-2"
          >
            Terminar el día
            <ChevronRight className="w-4 h-4" />
          </button>
        )}

        {!passed && (
          <button
            onClick={() => {
              setAnswers({})
              setQIndex(0)
              setShowResult(false)
            }}
            className="w-full py-3 rounded-xl bg-glacier text-white font-semibold hover:bg-glacier/90 transition-colors flex items-center justify-center gap-2"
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

      <div key={currentQ.id} className="bg-white rounded-2xl border border-ice p-4">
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

// ─── Generación con IA ────────────────────────────────────────────────────────

const AI_BLOCK_TYPES: BlockType[] = [
  'input', 'vocabulary', 'phrasal_verbs', 'grammar', 'practice', 'simulation', 'writing', 'evaluation',
]

function assertNotEmpty<T>(items: T[]): T[] {
  if (items.length === 0) throw new Error('La IA devolvió un bloque vacío')
  return items
}

async function generateBlock(
  type: BlockType, day: Day, level: CEFRLevel, idx: number, help: SpanishHelpLevel,
): Promise<Partial<MockBlock>> {
  switch (type) {
    case 'input':
      return generateBlockInput(day.topic, day.grammarFocus, level)

    case 'vocabulary':
    case 'phrasal_verbs': {
      const words = await generateBlockVocabulary(type === 'phrasal_verbs' ? `phrasal verbs: ${day.topic}` : day.topic, level)
      return {
        words: assertNotEmpty(words).map(w => ({
          ...w,
          id: wordIdFor(w.word),
          type: type === 'phrasal_verbs' ? 'phrasal_verb' : 'professional',
          level,
          moduleId: day.moduleId,
          dayNumber: day.dayNumber,
        })),
      }
    }

    case 'grammar': {
      const g = await generateBlockGrammar(day.topic, day.grammarFocus, level, help)
      return {
        discoveryQuestion: g.discoveryQuestion,
        explanation: g.explanation,
        examples: g.examples,
        structure: g.structure,
        whenToUse: g.whenToUse,
        commonMistakes: g.commonMistakes,
        tip: g.tip,
      }
    }

    case 'practice':
      return {
        exercises: assertNotEmpty(
          cleanQuestions(await generateBlockPractice(day.topic, day.grammarFocus, level, 4, help), `p${idx}`),
        ),
      }

    case 'simulation': {
      const sim = await generateBlockSimulation(day.topic, level)
      assertNotEmpty(sim.turns.filter(t => t.speaker === 'character' && t.text.trim()))
      return { character: sim.character, characterRole: sim.characterRole, scenario: sim.scenario, turns: sim.turns }
    }

    case 'writing': {
      const w = await generateBlockWriting(day.topic, level, help)
      return { writingPrompt: w.prompt, writingHints: w.hints }
    }

    case 'evaluation': {
      // Si la IA falla se usa el quiz fijo del día: la evaluación no se puede saltar.
      const fixed = cleanQuestions((day.quiz?.questions ?? []).map(q => ({ ...q })), `q${idx}`)
      try {
        const generated = cleanQuestions(await generateBlockPractice(day.topic, day.grammarFocus, level, 5, help), `e${idx}`)
        if (generated.length >= 3) return { questions: generated }
      } catch (err) {
        if (fixed.length === 0) throw err
        console.error('Evaluación con IA no disponible, se usa el quiz fijo:', err)
      }
      return { questions: assertNotEmpty(fixed) }
    }

    default:
      return {}
  }
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function ClasePage() {
  const { modulo = 'a1', dia = '1' } = useParams<{ modulo: string; dia: string }>()
  const navigate = useNavigate()
  const { showToast } = useToast()
  const { refreshEnrollment, settings } = useAuth()
  const enrollment = useEnrollment()

  const dayId = `day-${modulo}-${dia}`
  const day = getDay(dayId)
  const level = modulo.toUpperCase() as CEFRLevel
  const baseBlocks: MockBlock[] = useMemo(
    () => (getDay(dayId)?.blocks ?? []).map(b => ({ type: b.type, title: b.title })),
    [dayId],
  )
  const total = baseBlocks.length

  // ─── State ───────────────────────────────────────────────────────────────────
  const [loadingDay, setLoadingDay] = useState(true)
  const [currentBlockIndex, setCurrentBlockIndex] = useState(0)
  const [completedBlocks, setCompletedBlocks] = useState<Set<number>>(new Set())
  const [finishing, setFinishing] = useState(false)
  const [showExitModal, setShowExitModal] = useState(false)
  const [paused, setPaused] = useState(false)
  const [selectedWord, setSelectedWord] = useState<Word | null>(null)
  const [savedWordIds, setSavedWordIds] = useState<Set<string>>(new Set())

  useEffect(() => {
    getSavedWordIds(enrollment.id)
      .then(ids => setSavedWordIds(prev => new Set([...ids, ...prev])))
      .catch(console.error)
  }, [enrollment.id])

  // Contenido generado por IA: índice del bloque → contenido
  const [aiContent, setAiContent] = useState<Map<number, Partial<MockBlock>>>(new Map())
  const [failedBlocks, setFailedBlocks] = useState<Set<number>>(new Set())
  const inFlight = useRef<Set<string>>(new Set())

  // Tiempo de estudio pendiente de guardar
  const lastTick = useRef(Date.now())

  // ─── Cargar el día y retomar donde quedó ──────────────────────────────────
  useEffect(() => {
    let cancelled = false
    setLoadingDay(true)
    setFailedBlocks(new Set())
    const blocks = getDay(dayId)?.blocks ?? []

    getModuleProgress(enrollment, `mod-${modulo}`)
      .then(async progress => {
        if (cancelled) return
        const saved = progress?.dayProgress[dayId]
        if (!saved || saved.status === 'locked') {
          if (blockedByTasks(progress, dayId)) {
            showToast('Termina tus tareas pendientes para abrir esta clase', 'info')
            navigate('/tareas', { replace: true })
          } else {
            showToast('Completa el día anterior para abrir esta clase', 'info')
            navigate('/ruta', { replace: true })
          }
          return
        }
        // Un día ya completado se repite desde cero.
        const done = new Set(
          saved.status === 'completed' ? [] : blocks.flatMap((b, i) => (saved.completedBlocks.includes(b.id) ? [i] : [])),
        )
        const firstPending = blocks.findIndex((_, i) => !done.has(i))
        // El contenido de la clase: el del navegador o, si no está, el del historial.
        let content = readLessonCache<Partial<MockBlock>>(enrollment.id, dayId)
        if (content.size === 0) {
          const record = await getLessonRecord(enrollment.id, dayId).catch(() => null)
          if (cancelled) return
          if (record) content = record.content as Map<number, Partial<MockBlock>>
        }
        setAiContent(content)
        setCompletedBlocks(done)
        setCurrentBlockIndex(Math.max(0, firstPending))
        lastTick.current = Date.now()
        setLoadingDay(false)
      })
      .catch(err => {
        console.error(err)
        if (cancelled) return
        showToast('No pudimos cargar la clase. Revisa tu conexión.', 'error')
        navigate('/ruta', { replace: true })
      })
    return () => { cancelled = true }
    // Solo al cambiar de día: refrescar la inscripción no debe reiniciar la clase.
  }, [dayId]) // eslint-disable-line react-hooks/exhaustive-deps

  const currentBlock: MockBlock = {
    ...(baseBlocks[currentBlockIndex] ?? { type: 'input', title: '' }),
    ...aiContent.get(currentBlockIndex),
  }
  const needsAi = AI_BLOCK_TYPES.includes(currentBlock.type)
  const contentReady = !needsAi || aiContent.has(currentBlockIndex)

  // Palabras del día ya generadas, para poder tocarlas en los textos
  const dayWords = [...aiContent.values()].flatMap(b => b.words ?? [])
  const grammarIndex = baseBlocks.findIndex(b => b.type === 'grammar')
  const grammarContent = grammarIndex >= 0 ? { ...baseBlocks[grammarIndex], ...aiContent.get(grammarIndex) } as MockBlock : undefined

  // ─── Generar el contenido del bloque actual ───────────────────────────────
  useEffect(() => {
    if (!day || loadingDay || contentReady || failedBlocks.has(currentBlockIndex)) return
    const idx = currentBlockIndex
    const requestKey = `${dayId}:${idx}`
    if (inFlight.current.has(requestKey)) return
    inFlight.current.add(requestKey)

    generateBlock(baseBlocks[idx].type, day, level, idx, settings.spanishHelpLevel)
      .then(content => {
        setAiContent(prev => {
          const next = new Map(prev).set(idx, content)
          writeLessonCache(enrollment.id, dayId, next)
          // También al historial, para releer la clase cuando quiera.
          saveLessonContent(enrollment.id, dayId, next).catch(console.error)
          return next
        })
      })
      .catch(err => {
        console.error('Falló la generación del bloque:', err)
        setFailedBlocks(prev => new Set(prev).add(idx))
      })
      .finally(() => inFlight.current.delete(requestKey))
  }, [currentBlockIndex, loadingDay, contentReady, failedBlocks, dayId]) // eslint-disable-line react-hooks/exhaustive-deps

  // ─── Handlers ─────────────────────────────────────────────────────────────
  function takeStudyMinutes(): number {
    // Máximo 30 min por bloque, por si la pestaña quedó abierta.
    const minutes = Math.min(30, Math.round((Date.now() - lastTick.current) / 60_000))
    if (minutes > 0) lastTick.current = Date.now()
    return minutes
  }

  async function handleBlockComplete() {
    if (!day || finishing) return
    const updated = new Set(completedBlocks).add(currentBlockIndex)
    setCompletedBlocks(updated)

    if (currentBlockIndex < total - 1) {
      setCurrentBlockIndex(currentBlockIndex + 1)
      window.scrollTo({ top: 0, behavior: 'smooth' })
      try {
        await Promise.all([
          saveBlockProgress(enrollment.id, dayId, [...updated].map(i => day.blocks[i].id)),
          logStudyMinutes(enrollment.id, takeStudyMinutes()),
        ])
      } catch (err) {
        console.error(err)
        showToast('No pudimos guardar tu avance. Revisa tu conexión.', 'error')
      }
      return
    }

    setFinishing(true)
    try {
      await logStudyMinutes(enrollment.id, takeStudyMinutes())
      const xp = await completeDay(enrollment, dayId)
      clearLessonCache(enrollment.id, dayId)
      // La tarea es un extra: si falla, el día ya quedó guardado.
      if (xp > 0) await assignDayTask(enrollment.id, day, level, dayWords.map(w => w.word)).catch(console.error)
      await refreshEnrollment()
      showToast(xp > 0 ? `¡Día completado! +${xp} XP` : '¡Día repasado!', 'success')
      // Con una tarea pendiente se abre esa; con varias, la lista.
      const pending = await getTasks(enrollment.id, 'pending').catch(() => [])
      if (pending.length === 1) navigate(`/tareas?tarea=${pending[0].id}`)
      else if (pending.length > 1) navigate('/tareas?clase=1')
      else navigate('/ruta')
    } catch (err) {
      console.error(err)
      showToast('No pudimos guardar el día. Inténtalo de nuevo.', 'error')
      setFinishing(false)
    }
  }

  function handleStudentWork(work: StudentWork) {
    saveStudentWork(enrollment.id, dayId, work).catch(console.error)
  }

  function handleQuizResult(answers: QuizAnswer[], score: number) {
    saveQuizAttempt(enrollment.id, dayId, answers, score).catch(err => {
      console.error(err)
      showToast('No pudimos guardar tu nota', 'error')
    })
  }

  function handleRetryBlock() {
    setFailedBlocks(prev => {
      const next = new Set(prev)
      next.delete(currentBlockIndex)
      return next
    })
  }

  function togglePause() {
    if (paused) lastTick.current = Date.now()
    setPaused(!paused)
  }

  function handleWordClick(wordStr: string) {
    const found = dayWords.find(w => w.word.toLowerCase() === wordStr.toLowerCase())
    if (found) {
      setSelectedWord(found)
    } else {
      showToast(`"${wordStr}" no está en el vocabulario de hoy`, 'info')
    }
  }

  function handleWordClickDirect(word: Word) {
    setSelectedWord(word)
  }

  async function handleSaveWord(word: Word) {
    // Una palabra se guarda una sola vez: la estrella cambia y no se repite el aviso.
    if (savedWordIds.has(word.id)) return
    setSavedWordIds(prev => new Set(prev).add(word.id))
    try {
      await saveWords(enrollment.id, [word])
      showToast(`Palabra guardada: "${word.word}"`, 'success')
    } catch (err) {
      console.error(err)
      setSavedWordIds(prev => {
        const next = new Set(prev)
        next.delete(word.id)
        return next
      })
      showToast('No pudimos guardar la palabra', 'error')
    }
  }

  /** Las palabras de la clase pasan al repaso al terminar el bloque. */
  function handleVocabularyComplete(words: Word[]) {
    setSavedWordIds(prev => new Set([...prev, ...words.map(w => w.id)]))
    saveWords(enrollment.id, words).catch(err => {
      console.error(err)
      showToast('No pudimos agregar las palabras a tu repaso', 'error')
    })
    void handleBlockComplete()
  }

  function handleExit() {
    navigate('/ruta')
  }

  // Progress info
  const displayPct = Math.round((completedBlocks.size / total) * 100)

  const diaNum = parseInt(dia, 10)
  const previousDay = day ? getDay(`day-${modulo}-${day.dayNumber - 1}`) : null

  if (!day || loadingDay) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-snow px-4 text-center">
        {day ? (
          <div className="w-10 h-10 rounded-full border-4 border-glacier border-t-transparent animate-spin" />
        ) : (
          <>
            <p className="text-night font-semibold">Esta clase no existe.</p>
            <button onClick={handleExit} className="text-glacier font-semibold text-sm hover:underline">
              Volver a Mi ruta
            </button>
          </>
        )}
      </div>
    )
  }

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
                Inglés · {level} · Día {diaNum} · Bloque {currentBlockIndex + 1} de {total}
              </p>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={togglePause}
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
          {failedBlocks.has(currentBlockIndex) ? (
            <div className="bg-white rounded-2xl border border-ice p-6 flex flex-col items-center gap-4 text-center">
              <AlertTriangle className="w-8 h-8 text-amber-500" />
              <div>
                <p className="text-night font-semibold">No pudimos preparar este bloque</p>
                <p className="text-night/50 text-sm mt-1">
                  El servicio de IA está ocupado. Suele resolverse en un momento.
                </p>
              </div>
              <button
                onClick={handleRetryBlock}
                className="w-full py-3 rounded-xl bg-glacier text-white font-semibold hover:bg-glacier/90 transition-colors flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                Reintentar
              </button>
              {currentBlock.type !== 'evaluation' && (
                <button onClick={() => void handleBlockComplete()} className="text-sm text-night/50 hover:text-night">
                  Saltar este bloque
                </button>
              )}
            </div>
          ) : !contentReady ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <div className="w-10 h-10 rounded-full border-2 border-glacier border-t-transparent animate-spin" />
              <div className="text-center">
                <p className="text-night font-semibold text-sm">Preparando tu clase con IA</p>
                <p className="text-night/50 text-xs mt-1">Esto solo tarda unos segundos...</p>
              </div>
            </div>
          ) : (
            <div key={currentBlockIndex}>
              {/* Block content */}
              {currentBlock.type === 'commitment_review' && (
                <CommitmentReviewBlock previousDay={previousDay} onComplete={handleBlockComplete} />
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
                  words={currentBlock.words ?? []}
                  onComplete={() => handleVocabularyComplete(currentBlock.words ?? [])}
                  onSaveWord={word => void handleSaveWord(word)}
                  savedIds={savedWordIds}
                  onWordClick={handleWordClickDirect}
                />
              )}

              {currentBlock.type === 'grammar' && (
                <GrammarBlock block={currentBlock} onComplete={handleBlockComplete} />
              )}

              {currentBlock.type === 'practice' && (
                <PracticeBlock block={currentBlock} rule={grammarContent} onComplete={handleBlockComplete} />
              )}

              {currentBlock.type === 'simulation' && (
                <SimulationBlock block={currentBlock} onComplete={handleBlockComplete} onCorrected={handleStudentWork} level={level} topic={day.topic} />
              )}

              {currentBlock.type === 'writing' && (
                <WritingBlock
                  onComplete={handleBlockComplete}
                  onCorrected={handleStudentWork}
                  writingPrompt={currentBlock.writingPrompt}
                  writingHints={currentBlock.writingHints}
                  level={level}
                />
              )}

              {currentBlock.type === 'evaluation' && (
                <EvaluationBlock block={currentBlock} onResult={handleQuizResult} onComplete={handleBlockComplete} />
              )}
            </div>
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
              onClick={togglePause}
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
          saved={savedWordIds.has(selectedWord.id)}
          onSave={word => void handleSaveWord(word)}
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
