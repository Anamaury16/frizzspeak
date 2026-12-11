import { useEffect, useState } from 'react'
import { Lightbulb, Timer } from 'lucide-react'
import { useEnrollment } from '../../contexts/AuthContext'
import { generateBlockPractice } from '../../lib/ai/blockContent'
import {
  bareWord, generateErrors, generateEscapeRoom, generateStory,
  type ErrorItem, type EscapeRoomContent, type Story,
} from '../../lib/ai/games'
import { cleanQuestions, isCorrectAnswer, type SimpleQuestion } from '../../lib/grading'
import { getModule, moduleIdFor } from '../../services/curriculum'
import type { CEFRLevel } from '../../types'
import { collocationsFor, type CollocationPair } from './collocations'
import { DIFFICULTY } from './difficulty'
import { card, Choices, Feedback, GameData, GameFrame, primaryButton, ResultScreen, shuffle } from './shared'

// Juegos adaptados al nivel del estudiante, casi todos con contenido de la IA.

const same = (a: string, b: string) => bareWord(a).toLowerCase() === bareWord(b).toLowerCase()

// ─── Error Detective ──────────────────────────────────────────────────────────

function ErrorRounds({ items, onReplay }: { items: ErrorItem[]; onReplay: () => void }) {
  const [index, setIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [failed, setFailed] = useState<string[]>([])
  const [tapped, setTapped] = useState<string | null>(null)
  const item = items[index]

  if (!item) {
    return <ResultScreen gameName="Error Detective" gameId="error_detective" score={score} wordsFailed={failed} onPlayAgain={onReplay} />
  }
  const found = tapped !== null && same(tapped, item.wrongWord)

  return (
    <GameFrame step={index} total={items.length} score={score} label="Caso">
      <p className="text-sm text-night/70">🔍 Toca la palabra equivocada:</p>
      <div className={`${card} flex flex-wrap gap-x-1.5 gap-y-2 text-lg`}>
        {item.sentence.split(/\s+/).map((word, i) => {
          const isWrong = same(word, item.wrongWord)
          return (
            <button
              key={i}
              disabled={tapped !== null}
              onClick={() => {
                setTapped(word)
                if (isWrong) setScore(s => s + 20)
                else setFailed(f => [...f, `${item.wrongWord} → ${item.correction}`])
              }}
              className={`px-1 rounded-lg font-semibold transition-colors ${
                tapped === null ? 'text-night hover:bg-ice'
                : isWrong ? 'bg-red-100 text-red-600'
                : word === tapped ? 'bg-ice text-night/50' : 'text-night'
              }`}
            >
              {word}
            </button>
          )
        })}
      </div>
      {tapped !== null && (
        <>
          <Feedback ok={found}>
            <p>
              {found ? '¡Bien visto! ' : 'No era esa. '}
              <s>{item.wrongWord}</s> → <strong>{item.correction}</strong>
            </p>
            <p className="mt-1">{item.explanation}</p>
          </Feedback>
          <button onClick={() => { setTapped(null); setIndex(i => i + 1) }} className={primaryButton}>Siguiente</button>
        </>
      )}
    </GameFrame>
  )
}

export function ErrorDetective() {
  const { currentLevel } = useEnrollment()
  return (
    <GameData load={() => generateErrors(currentLevel)}>
      {(items, replay) => <ErrorRounds items={items} onReplay={replay} />}
    </GameData>
  )
}

// ─── Story Order ──────────────────────────────────────────────────────────────

function StoryRound({ story, onReplay }: { story: Story; onReplay: () => void }) {
  const [options] = useState(() => shuffle(story.sentences))
  const [placed, setPlaced] = useState(0)
  const [mistakes, setMistakes] = useState(0)
  const [wrong, setWrong] = useState<string | null>(null)
  const [showResult, setShowResult] = useState(false)
  const score = Math.max(0, 100 - mistakes * 10)
  const done = placed === story.sentences.length

  if (showResult) {
    return <ResultScreen gameName="Story Order" gameId="story_order" score={score} wordsFailed={[]} onPlayAgain={onReplay} />
  }
  return (
    <GameFrame step={placed} total={story.sentences.length} score={score} label="Frase">
      <h3 className="font-heading font-bold text-night text-lg">{story.title}</h3>
      <ol className="flex flex-col gap-2">
        {story.sentences.slice(0, placed).map((s, i) => (
          <li key={s} className="bg-green-50 text-green-700 rounded-xl px-4 py-3 text-sm">{i + 1}. {s}</li>
        ))}
      </ol>
      {done ? (
        <button onClick={() => setShowResult(true)} className={primaryButton}>Ver resultado</button>
      ) : (
        <>
          <p className="text-sm text-night/70">¿Qué pasa {placed === 0 ? 'primero' : 'después'}?</p>
          <div className="flex flex-col gap-2">
            {options.filter(o => !story.sentences.slice(0, placed).includes(o)).map(o => (
              <button
                key={o}
                onClick={() => {
                  if (o === story.sentences[placed]) {
                    setPlaced(p => p + 1)
                    setWrong(null)
                  } else {
                    setMistakes(m => m + 1)
                    setWrong(o)
                  }
                }}
                className={`text-left rounded-xl border-2 px-4 py-3 text-sm transition-colors ${
                  wrong === o ? 'border-red-400 bg-red-50 text-red-600' : 'border-ice bg-white text-night hover:bg-ice'
                }`}
              >
                {o}
              </button>
            ))}
          </div>
        </>
      )}
    </GameFrame>
  )
}

export function StoryOrder() {
  const { currentLevel } = useEnrollment()
  return (
    <GameData load={() => generateStory(currentLevel)}>
      {(story, replay) => <StoryRound story={story} onReplay={replay} />}
    </GameData>
  )
}

// ─── Escape Room ──────────────────────────────────────────────────────────────

function EscapeRound({ room, onReplay }: { room: EscapeRoomContent; onReplay: () => void }) {
  const minutes = DIFFICULTY[useEnrollment().currentLevel].escapeMinutes
  const [started, setStarted] = useState(false)
  const [deadline, setDeadline] = useState(0)
  const [left, setLeft] = useState(minutes * 60)
  const [index, setIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [tried, setTried] = useState<string[]>([])
  const [hint, setHint] = useState(false)
  const [options] = useState(() => room.puzzles.map(p => shuffle([...new Set(p.options)])))
  const puzzle = room.puzzles[index]
  const over = started && (!puzzle || left <= 0)

  useEffect(() => {
    if (!started || over) return
    const timer = setInterval(() => setLeft(Math.max(0, Math.round((deadline - Date.now()) / 1000))), 500)
    return () => clearInterval(timer)
  }, [started, over, deadline])

  if (!started) {
    return (
      <div className="max-w-md mx-auto px-4 py-8 flex flex-col gap-4">
        <div className={card}>
          <p className="text-4xl mb-3">🚪</p>
          <p className="text-night leading-relaxed">{room.intro}</p>
          <p className="text-sm text-night/60 mt-4">
            {room.puzzles.length} enigmas en {minutes} minutos. Cada error o pista resta puntos.
          </p>
        </div>
        <button
          onClick={() => { setDeadline(Date.now() + minutes * 60_000); setStarted(true) }}
          className={primaryButton}
        >
          Entrar
        </button>
      </div>
    )
  }
  if (over) {
    return (
      <ResultScreen
        gameName="Escape Room" gameId="escape_room" score={score} wordsFailed={[]}
        message={puzzle ? 'Se acabó el tiempo' : '¡Escapaste!'} onPlayAgain={onReplay}
      />
    )
  }
  return (
    <GameFrame step={index} total={room.puzzles.length} score={score} label="Enigma">
      <p className={`flex items-center justify-center gap-2 font-mono font-bold ${left < 60 ? 'text-red-600' : 'text-night'}`}>
        <Timer className="w-4 h-4" />
        {String(Math.floor(left / 60)).padStart(2, '0')}:{String(left % 60).padStart(2, '0')}
      </p>
      <div className={`${card} flex flex-col gap-3`}>
        <p className="text-night/80 text-sm leading-relaxed">{puzzle.scene}</p>
        <p className="text-night font-semibold">{puzzle.question}</p>
      </div>
      <div className="flex flex-col gap-2">
        {options[index].map(o => (
          <button
            key={o}
            disabled={tried.includes(o)}
            onClick={() => {
              if (o !== puzzle.correctAnswer) {
                setTried(t => [...t, o])
                return
              }
              setScore(s => s + Math.max(5, 25 - tried.length * 10 - (hint ? 5 : 0)))
              setTried([])
              setHint(false)
              setIndex(i => i + 1)
            }}
            className={`text-left rounded-xl border-2 px-4 py-3 text-sm font-semibold transition-colors ${
              tried.includes(o) ? 'border-red-400 bg-red-50 text-red-600 line-through' : 'border-ice bg-white text-night hover:bg-ice'
            }`}
          >
            {o}
          </button>
        ))}
      </div>
      {hint ? (
        <p className="text-sm bg-amber-50 text-amber-700 rounded-xl px-4 py-3">{puzzle.hint}</p>
      ) : (
        <button onClick={() => setHint(true)} className="flex items-center justify-center gap-2 text-sm font-semibold text-night/50 hover:text-night">
          <Lightbulb className="w-4 h-4" /> Pedir una pista
        </button>
      )}
    </GameFrame>
  )
}

export function EscapeRoom() {
  const { currentLevel } = useEnrollment()
  return (
    <GameData load={() => generateEscapeRoom(currentLevel)}>
      {(room, replay) => <EscapeRound room={room} onReplay={replay} />}
    </GameData>
  )
}

// ─── Collocation Match ────────────────────────────────────────────────────────

function CollocationRound({ pairs, onReplay }: { pairs: CollocationPair[]; onReplay: () => void }) {
  const [verbs] = useState(() => shuffle(pairs))
  const [nouns] = useState(() => shuffle(pairs))
  const [verb, setVerb] = useState<CollocationPair | null>(null)
  const [matched, setMatched] = useState<CollocationPair[]>([])
  const [failed, setFailed] = useState<Set<string>>(new Set())
  const [mistakes, setMistakes] = useState(0)
  const [wrong, setWrong] = useState<string | null>(null)
  const [showResult, setShowResult] = useState(false)
  const score = Math.max(0, matched.length * 15 - mistakes * 5)
  const last = matched[matched.length - 1]

  if (showResult) {
    return <ResultScreen gameName="Collocation Match" gameId="collocation_match" score={score} wordsFailed={[...failed]} onPlayAgain={onReplay} />
  }
  const tile = (active: boolean, done: boolean, bad: boolean) => `w-full min-h-12 rounded-xl border-2 px-2 py-2 text-sm font-semibold transition-colors ${
    done ? 'border-transparent bg-green-50 text-green-700' : bad ? 'border-red-400 bg-red-50 text-red-600'
    : active ? 'border-glacier bg-glacier/10 text-glacier' : 'border-ice bg-white text-night hover:bg-ice'
  }`

  return (
    <GameFrame step={matched.length} total={pairs.length} score={score} label="Pareja">
      <p className="text-sm text-night/70">Toca un verbo y después la palabra que lo acompaña.</p>
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-2">
          {verbs.map(p => (
            <button key={p.verb} disabled={matched.includes(p)} onClick={() => { setVerb(p); setWrong(null) }} className={tile(verb === p, matched.includes(p), false)}>
              {p.verb}
            </button>
          ))}
        </div>
        <div className="flex flex-col gap-2">
          {nouns.map(p => (
            <button
              key={p.verb}
              disabled={!verb || matched.includes(p)}
              onClick={() => {
                if (!verb) return
                if (p === verb) {
                  setMatched(m => [...m, p])
                  setVerb(null)
                  setWrong(null)
                } else {
                  setMistakes(m => m + 1)
                  setFailed(f => new Set(f).add(`${verb.verb} ${verb.noun}`))
                  setWrong(p.noun)
                }
              }}
              className={tile(false, matched.includes(p), wrong === p.noun)}
            >
              {p.noun}
            </button>
          ))}
        </div>
      </div>
      {last && (
        <p className="text-sm text-night/60 text-center">
          <strong className="text-night">{last.verb} {last.noun}</strong>: {last.translation}
        </p>
      )}
      {matched.length === pairs.length && (
        <button onClick={() => setShowResult(true)} className={primaryButton}>Ver resultado</button>
      )}
    </GameFrame>
  )
}

export function CollocationMatch() {
  const { currentLevel } = useEnrollment()
  return (
    <GameData load={async () => {
      const byVerb = new Map(shuffle(collocationsFor(currentLevel)).map(p => [p.verb, p]))
      return [...byVerb.values()].slice(0, 6)
    }}>
      {(pairs, replay) => <CollocationRound pairs={pairs} onReplay={replay} />}
    </GameData>
  )
}

// ─── Boss Battle ──────────────────────────────────────────────────────────────

function BossRound({ questions, level, onReplay }: { questions: SimpleQuestion[]; level: CEFRLevel; onReplay: () => void }) {
  const { bossHits, bossHearts } = DIFFICULTY[level]
  const hitsToWin = Math.min(bossHits, questions.length - bossHearts + 1)
  const [index, setIndex] = useState(0)
  const [hits, setHits] = useState(0)
  const [hearts, setHearts] = useState(bossHearts)
  const [text, setText] = useState('')
  const [answer, setAnswer] = useState<string | null>(null)
  const [failed, setFailed] = useState<string[]>([])
  const question = questions[index]
  const won = hits >= hitsToWin
  const score = hits * 20 + (won ? hearts * 10 : 0)

  if (!question || (answer === null && (won || hearts === 0))) {
    return (
      <ResultScreen
        gameName="Boss Battle" gameId="boss_battle" score={score} wordsFailed={failed}
        message={won ? `¡Venciste al jefe de ${level}!` : 'El jefe ganó esta vez'} onPlayAgain={onReplay}
      />
    )
  }

  const ok = answer !== null && isCorrectAnswer(question, answer)
  function reply(value: string) {
    if (answer !== null) return
    setAnswer(value)
    if (isCorrectAnswer(question, value)) setHits(h => h + 1)
    else {
      setHearts(h => h - 1)
      setFailed(f => [...f, question.type === 'true_false' ? question.prompt : question.correctAnswer])
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-6 flex flex-col gap-5">
      <div className="gradient-aurora-intense rounded-2xl p-5 text-white text-center">
        <p className="text-5xl mb-2">{won ? '💥' : '🐉'}</p>
        <p className="font-heading font-bold">Jefe de nivel {level}</p>
        <div className="h-3 bg-white/20 rounded-full overflow-hidden mt-3" role="img" aria-label={`Al jefe le quedan ${hitsToWin - hits} golpes`}>
          <div className="h-full bg-gold rounded-full transition-all" style={{ width: `${((hitsToWin - hits) / hitsToWin) * 100}%` }} />
        </div>
      </div>
      <div className="flex justify-between text-sm">
        <span role="img" aria-label={`Te quedan ${hearts} vidas`}>{'❤️'.repeat(hearts)}{'🤍'.repeat(bossHearts - hearts)}</span>
        <span className="font-semibold text-glacier">{score} pts</span>
      </div>
      <p className={`${card} text-night font-semibold`}>{question.prompt}</p>
      {question.type === 'fill_blank' ? (
        <form onSubmit={e => { e.preventDefault(); if (text.trim()) reply(text) }} className="flex gap-2">
          <input
            value={text}
            onChange={e => setText(e.target.value)}
            disabled={answer !== null}
            placeholder="Escribe la palabra que falta..."
            className="flex-1 min-w-0 px-4 py-3 rounded-xl border border-ice bg-white text-night text-sm focus:outline-none focus:ring-2 focus:ring-glacier/50"
          />
          <button type="submit" disabled={!text.trim() || answer !== null} className="px-5 rounded-xl bg-glacier text-white font-semibold text-sm disabled:opacity-40">
            Atacar
          </button>
        </form>
      ) : (
        <Choices
          options={question.type === 'true_false'
            ? [{ value: 'true', label: 'Verdadero' }, { value: 'false', label: 'Falso' }]
            : (question.options ?? []).map(o => ({ value: o, label: o }))}
          correct={question.correctAnswer}
          selected={answer}
          onSelect={reply}
        />
      )}
      {answer !== null && (
        <>
          <Feedback ok={ok}>
            {ok ? '¡Golpe directo!' : <>Pierdes una vida.{question.type !== 'true_false' && <> Era <strong>{question.correctAnswer}</strong>.</>}</>}
          </Feedback>
          <button onClick={() => { setAnswer(null); setText(''); setIndex(i => i + 1) }} className={primaryButton}>Continuar</button>
        </>
      )}
    </div>
  )
}

export function BossBattle() {
  const { currentLevel, currentDayNumber } = useEnrollment()

  async function load(): Promise<SimpleQuestion[]> {
    const days = shuffle((getModule(moduleIdFor(currentLevel))?.days ?? []).filter(d => !d.isReviewDay && d.dayNumber <= currentDayNumber)).slice(0, 2)
    // Solo temas que el estudiante ya alcanzó. El primer día hay uno solo.
    const perDay = days.length > 1 ? 6 : 12
    const batches = await Promise.all(days.map(d => generateBlockPractice(d.topic, d.grammarFocus, currentLevel, perDay)))
    const questions = cleanQuestions(shuffle(batches.flat()), 'boss')
    if (questions.length < DIFFICULTY[currentLevel].bossHearts + 2) throw new Error('No hay suficientes preguntas para el jefe')
    return questions
  }

  return (
    <GameData load={load}>
      {(questions, replay) => <BossRound questions={questions} level={currentLevel} onReplay={replay} />}
    </GameData>
  )
}
