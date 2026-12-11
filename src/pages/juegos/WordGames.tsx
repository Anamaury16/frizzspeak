import { useEffect, useState } from 'react'
import { Volume2 } from 'lucide-react'
import AudioPlayer from '../../components/ui/AudioPlayer'
import { useAuth, useEnrollment } from '../../contexts/AuthContext'
import { bareWord } from '../../lib/ai/games'
import { speak } from '../../lib/speech'
import { getWords } from '../../services/words'
import type { Word } from '../../types'
import { DIFFICULTY } from './difficulty'
import { wordBankFor } from './wordBank'
import { card, Choices, Feedback, GameData, GameFrame, primaryButton, ResultScreen, shuffle } from './shared'

// Juegos que usan las palabras del estudiante y las del catálogo de su nivel.

/**
 * Palabras del nivel actual: primero las guardadas en clase, luego las del curso
 * que ya tocaba ver y al final las del banco del nivel. Nada de temas futuros.
 */
export function useWordPool(): () => Promise<Word[]> {
  const enrollment = useEnrollment()
  return async () => {
    const mine = (await getWords(enrollment.id)).filter(({ word, saved }) =>
      word.level === enrollment.currentLevel && (saved || word.dayNumber <= enrollment.currentDayNumber),
    )
    const ordered = [
      ...shuffle(mine.filter(w => w.saved).map(w => w.word)),
      ...shuffle([...mine.filter(w => !w.saved).map(w => w.word), ...wordBankFor(enrollment.currentLevel)]),
    ]
    return [...new Map(ordered.map(w => [w.word.toLowerCase(), w])).values()]
  }
}

function useDifficulty() {
  return DIFFICULTY[useEnrollment().currentLevel]
}

// ─── Listening Bingo ──────────────────────────────────────────────────────────

function BingoRound({ words, onReplay }: { words: Word[]; onReplay: () => void }) {
  const { settings } = useAuth()
  const { bingoCard, bingoExtra, speechRate } = useDifficulty()
  const [board] = useState(() => shuffle(words.slice(0, bingoCard)))
  const [calls] = useState(() => shuffle(words.slice(0, bingoCard + bingoExtra)))
  const [started, setStarted] = useState(false)
  const [turn, setTurn] = useState(0)
  const [marked, setMarked] = useState<Set<string>>(new Set())
  const [failed, setFailed] = useState<string[]>([])
  const [feedback, setFeedback] = useState<{ ok: boolean; word: Word } | null>(null)
  const called = calls[turn]
  const score = marked.size * 10

  useEffect(() => {
    if (!started || !called) return
    return speak(called.word, { accent: settings.audioAccent, rate: speechRate, onEnd: () => {} })
  }, [started, called]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!started) {
    return (
      <div className="max-w-md mx-auto px-4 py-8 flex flex-col gap-4">
        <div className={card}>
          <h3 className="font-heading font-semibold text-night mb-2">¿Cómo jugar?</h3>
          <p className="text-sm text-night/70">
            Escucha cada palabra y tócala en tu cartón. Cuidado: algunas palabras no están. En ese caso, toca «No está».
          </p>
        </div>
        <button onClick={() => setStarted(true)} className={primaryButton}>Empezar</button>
      </div>
    )
  }
  if (!called) {
    return (
      <ResultScreen
        gameName="Listening Bingo" gameId="listening_bingo" score={score} wordsFailed={failed}
        message={marked.size === bingoCard ? '¡Bingo! Cartón completo' : undefined} onPlayAgain={onReplay}
      />
    )
  }

  function answer(id: string | null) {
    if (feedback) return
    const onBoard = board.some(w => w.id === called.id)
    const ok = onBoard ? id === called.id : id === null
    if (ok && onBoard) setMarked(prev => new Set(prev).add(called.id))
    if (!ok) setFailed(prev => [...prev, called.word])
    setFeedback({ ok, word: called })
  }

  return (
    <GameFrame step={turn} total={calls.length} score={score} label="Palabra">
      <div className="flex justify-center">
        <AudioPlayer key={called.id} text={called.word} rate={speechRate} label="Escuchar otra vez" compact />
      </div>
      <div className="grid grid-cols-3 gap-2">
        {board.map(w => (
          <button
            key={w.id}
            onClick={() => answer(w.id)}
            disabled={marked.has(w.id) || feedback !== null}
            className={`min-h-20 px-1 rounded-xl border-2 text-sm font-semibold break-words transition-colors ${
              marked.has(w.id) ? 'gradient-glacier border-transparent text-white' : 'bg-white border-ice text-night hover:bg-ice'
            }`}
          >
            {w.word}
          </button>
        ))}
      </div>
      {feedback ? (
        <>
          <Feedback ok={feedback.ok}>
            Dijo <strong>{feedback.word.word}</strong>: {feedback.word.translation}
          </Feedback>
          <button onClick={() => { setFeedback(null); setTurn(t => t + 1) }} className={primaryButton}>Siguiente</button>
        </>
      ) : (
        <button onClick={() => answer(null)} className="text-sm font-semibold text-night/50 hover:text-night py-2">No está</button>
      )}
    </GameFrame>
  )
}

export function ListeningBingo() {
  const load = useWordPool()
  return <GameData load={load}>{(words, replay) => <BingoRound words={words} onReplay={replay} />}</GameData>
}

// ─── Hangman ──────────────────────────────────────────────────────────────────

const ALPHABET = [...'abcdefghijklmnopqrstuvwxyz']

function HangmanRound({ word, onReplay }: { word: Word; onReplay: () => void }) {
  const target = word.word.toLowerCase()
  const letters = new Set([...target].filter(c => ALPHABET.includes(c)))
  const { hangmanLives: lives, hangmanFirstLetter } = useDifficulty()
  const [guessed, setGuessed] = useState<Set<string>>(() => new Set(hangmanFirstLetter ? [...letters].slice(0, 1) : []))
  const misses = [...guessed].filter(c => !letters.has(c)).length
  const won = [...letters].every(c => guessed.has(c))
  const over = won || misses >= lives

  useEffect(() => {
    if (over) return
    const onKey = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase()
      if (ALPHABET.includes(key) && !e.ctrlKey && !e.metaKey) setGuessed(prev => new Set(prev).add(key))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [over])

  if (over) {
    return (
      <ResultScreen
        gameName="Hangman" gameId="hangman" score={won ? Math.round(100 * (1 - misses / (lives + 2))) : 0} wordsFailed={won ? [] : [word.word]}
        message={`La palabra era «${word.word}»: ${word.translation}`} onPlayAgain={onReplay}
      />
    )
  }
  return (
    <div className="max-w-md mx-auto px-4 py-6 flex flex-col gap-6">
      <div className={`${card} text-center flex flex-col gap-4`}>
        <p className="text-2xl" role="img" aria-label={`Te quedan ${lives - misses} vidas`}>
          {'❤️'.repeat(lives - misses)}{'🤍'.repeat(misses)}
        </p>
        <p className="text-sm text-night/60">Pista: <strong className="text-night">{word.translation}</strong></p>
        <p className="flex flex-wrap justify-center gap-x-1.5 gap-y-3" aria-label="Palabra oculta">
          {[...target].map((c, i) => (
            <span
              key={i}
              className={`w-7 text-2xl font-heading font-bold text-night ${letters.has(c) ? 'border-b-2 border-night/30' : ''}`}
            >
              {!letters.has(c) || guessed.has(c) ? c : ' '}
            </span>
          ))}
        </p>
      </div>
      <div className="grid grid-cols-7 gap-1.5">
        {ALPHABET.map(c => (
          <button
            key={c}
            onClick={() => setGuessed(prev => new Set(prev).add(c))}
            disabled={guessed.has(c)}
            className={`h-11 rounded-lg font-semibold uppercase text-sm transition-colors ${
              !guessed.has(c) ? 'bg-white border border-ice text-night hover:bg-ice'
              : letters.has(c) ? 'bg-emerald-500 text-white' : 'bg-night/10 text-night/30'
            }`}
          >
            {c}
          </button>
        ))}
      </div>
    </div>
  )
}

export function Hangman() {
  const pool = useWordPool()
  return (
    <GameData load={async () => shuffle((await pool()).filter(w => bareWord(w.word).length >= 4).slice(0, 25))[0]}>
      {(word, replay) => <HangmanRound word={word} onReplay={replay} />}
    </GameData>
  )
}

// ─── Sentence Builder ─────────────────────────────────────────────────────────

interface Sentence { text: string; translation: string }

function SentenceRounds({ sentences, onReplay }: { sentences: Sentence[]; onReplay: () => void }) {
  const [index, setIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [failed, setFailed] = useState<string[]>([])
  const current = sentences[index]

  if (!current) {
    return <ResultScreen gameName="Sentence Builder" gameId="sentence_builder" score={score} wordsFailed={failed} onPlayAgain={onReplay} />
  }
  return (
    <GameFrame step={index} total={sentences.length} score={score} label="Oración">
      <SentenceRound
        key={index}
        sentence={current}
        onResult={ok => (ok ? setScore(s => s + 20) : setFailed(f => [...f, current.text]))}
        onNext={() => setIndex(i => i + 1)}
      />
    </GameFrame>
  )
}

function SentenceRound({ sentence, onResult, onNext }: {
  sentence: Sentence
  onResult: (ok: boolean) => void
  onNext: () => void
}) {
  const [tiles] = useState(() => shuffle(sentence.text.split(/\s+/).map((text, id) => ({ id, text }))))
  const [picked, setPicked] = useState<number[]>([])
  const [result, setResult] = useState<boolean | null>(null)
  const textOf = (id: number) => tiles.find(t => t.id === id)!.text

  function check() {
    const ok = picked.map(textOf).join(' ') === sentence.text
    setResult(ok)
    onResult(ok)
  }

  const tile = 'px-3 py-2 rounded-xl border-2 border-ice bg-white text-night text-sm font-semibold hover:bg-ice transition-colors'
  return (
    <>
      <p className="text-night/70 text-sm">Construye en inglés: <strong className="text-night">{sentence.translation}</strong></p>
      <div role="group" aria-label="Tu oración" className="min-h-28 rounded-2xl border-2 border-dashed border-glacier/30 p-3 flex flex-wrap content-start gap-2">
        {picked.map(id => (
          <button key={id} disabled={result !== null} onClick={() => setPicked(p => p.filter(x => x !== id))} className={tile}>
            {textOf(id)}
          </button>
        ))}
      </div>
      <div role="group" aria-label="Palabras disponibles" className="flex flex-wrap gap-2 min-h-12">
        {tiles.filter(t => !picked.includes(t.id)).map(t => (
          <button key={t.id} onClick={() => setPicked(p => [...p, t.id])} className={tile}>{t.text}</button>
        ))}
      </div>
      {result === null ? (
        <button onClick={check} disabled={picked.length < tiles.length} className={primaryButton}>Comprobar</button>
      ) : (
        <>
          <Feedback ok={result}>{result ? '¡Perfecto!' : <>Era: <strong>{sentence.text}</strong></>}</Feedback>
          <div className="flex justify-center"><AudioPlayer text={sentence.text} label="Escuchar" compact /></div>
          <button onClick={onNext} className={primaryButton}>Siguiente</button>
        </>
      )}
    </>
  )
}

export function SentenceBuilder() {
  const pool = useWordPool()
  const { sentenceWords: [min, max] } = useDifficulty()
  return (
    <GameData load={async () => {
      const sentences = (await pool())
        .map(w => ({ text: w.exampleSentence.trim().replace(/\s+/g, ' '), translation: w.exampleTranslation }))
        // Una sola oración: con dos habría varios órdenes posibles.
        .filter(({ text }) => !/[.!?]\s/.test(text) && text.split(' ').length >= min && text.split(' ').length <= max)
      return shuffle(sentences.slice(0, 15)).slice(0, 5)
    }}>
      {(sentences, replay) => <SentenceRounds sentences={sentences} onReplay={replay} />}
    </GameData>
  )
}

// ─── Stress Hunter ────────────────────────────────────────────────────────────

interface StressWord { word: Word; syllables: string[]; stressed: number }

/** La pronunciación aproximada marca la sílaba fuerte en mayúsculas: "in-tro-DYUS". */
function toStressWord(word: Word): StressWord | null {
  if (/\s/.test(word.word.trim())) return null
  const syllables = (word.approximatePronunciation ?? '').split('-').filter(Boolean)
  const strong = syllables.flatMap((s, i) => (s === s.toUpperCase() && s !== s.toLowerCase() ? [i] : []))
  return syllables.length >= 2 && strong.length === 1
    ? { word, syllables: syllables.map(s => s.toLowerCase()), stressed: strong[0] }
    : null
}

function StressRounds({ words, onReplay }: { words: StressWord[]; onReplay: () => void }) {
  const [index, setIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [failed, setFailed] = useState<string[]>([])
  const [selected, setSelected] = useState<string | null>(null)
  const current = words[index]

  if (!current) {
    return <ResultScreen gameName="Stress Hunter" gameId="stress_hunter" score={score} wordsFailed={failed} onPlayAgain={onReplay} />
  }
  const correct = String(current.stressed)
  return (
    <GameFrame step={index} total={words.length} score={score} label="Palabra">
      <div className={`${card} text-center flex flex-col items-center gap-3`}>
        <Volume2 className="w-6 h-6 text-glacier" />
        <p className="text-3xl font-heading font-bold text-night">{current.word.word}</p>
        <p className="text-sm text-night/50">{current.word.translation}</p>
        <AudioPlayer key={current.word.id} text={current.word.word} label="Escuchar" compact />
      </div>
      <p className="text-sm text-night/70 text-center">¿Qué sílaba suena más fuerte?</p>
      <Choices
        options={current.syllables.map((label, i) => ({ value: String(i), label }))}
        correct={correct}
        selected={selected}
        onSelect={value => {
          setSelected(value)
          if (value === correct) setScore(s => s + 10)
          else setFailed(f => [...f, current.word.word])
        }}
      />
      {selected !== null && (
        <button onClick={() => { setSelected(null); setIndex(i => i + 1) }} className={primaryButton}>Siguiente</button>
      )}
    </GameFrame>
  )
}

export function StressHunter() {
  const pool = useWordPool()
  return (
    <GameData load={async () => shuffle((await pool()).flatMap(w => toStressWord(w) ?? []).slice(0, 20)).slice(0, 8)}>
      {(words, replay) => <StressRounds words={words} onReplay={replay} />}
    </GameData>
  )
}
