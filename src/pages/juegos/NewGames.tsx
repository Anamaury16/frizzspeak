import { useEffect, useState } from 'react'
import { useEnrollment } from '../../contexts/AuthContext'
import { MatchBoard, ListenButton, TextAnswer } from '../../components/exercises'
import { card, Choices, Feedback, GameData, GameFrame, primaryButton, ResultScreen, shuffle } from './shared'
import { CATEGORIES, DEFINITIONS, numberRound, SNAP, type CategorySet, type NumberItem } from './newGamesData'

// ─── Conecta definiciones ─────────────────────────────────────────────────────

const PAIRS_PER_ROUND = 5
const MATCH_ROUNDS = 2

function DefinitionRounds({ rounds, onReplay }: { rounds: [string, string][][]; onReplay: () => void }) {
  const [index, setIndex] = useState(0)
  const [mistakes, setMistakes] = useState(0)
  const [roundDone, setRoundDone] = useState(false)
  const total = rounds.length * PAIRS_PER_ROUND
  const score = Math.max(0, Math.round(((total - mistakes) / total) * 100))

  if (index >= rounds.length) {
    return (
      <ResultScreen
        gameName="Conecta definiciones" gameId="definition_match" score={score} wordsFailed={[]}
        message={mistakes === 0 ? '¡Perfecto, sin errores!' : `${mistakes} ${mistakes === 1 ? 'error' : 'errores'} en total`}
        onPlayAgain={onReplay}
      />
    )
  }

  return (
    <GameFrame step={index} total={rounds.length} score={score}>
      <p className="text-sm text-night/60">Toca una palabra y luego su definición. Todo está en inglés: ¡piensa en inglés!</p>
      <MatchBoard
        key={index}
        pairs={rounds[index]}
        leftLabel="Word"
        rightLabel="Definition"
        onFinish={m => { setMistakes(x => x + m); setRoundDone(true) }}
      />
      {roundDone && (
        <button className={primaryButton} onClick={() => { setRoundDone(false); setIndex(i => i + 1) }}>
          {index + 1 < rounds.length ? 'Siguiente ronda' : 'Ver resultado'}
        </button>
      )}
    </GameFrame>
  )
}

export function DefinitionMatch() {
  const { currentLevel } = useEnrollment()
  return (
    <GameData load={async () => {
      const all = shuffle(DEFINITIONS[currentLevel])
      return Array.from({ length: MATCH_ROUNDS }, (_, r) => all.slice(r * PAIRS_PER_ROUND, (r + 1) * PAIRS_PER_ROUND))
    }}>
      {(rounds, replay) => <DefinitionRounds rounds={rounds} onReplay={replay} />}
    </GameData>
  )
}

// ─── Categorías ───────────────────────────────────────────────────────────────

function CategoryRound({ set, onReplay }: { set: CategorySet & { order: [string, number][] }; onReplay: () => void }) {
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [failed, setFailed] = useState<string[]>([])
  const item = set.order[index]

  if (!item) {
    return (
      <ResultScreen
        gameName="Categorías" gameId="category_sort" score={Math.round((score / set.order.length) * 100)} wordsFailed={failed}
        message={set.title} onPlayAgain={onReplay}
      />
    )
  }

  function choose(group: number) {
    if (picked !== null) return
    setPicked(group)
    if (group === item[1]) setScore(s => s + 1)
    else setFailed(f => [...f, item[0]])
  }

  return (
    <GameFrame step={index} total={set.order.length} score={score * 10} label="Palabra">
      <p className="text-sm font-semibold text-glacier text-center">{set.title}</p>
      <p className={`${card} text-center font-heading font-bold text-2xl text-night`}>{item[0]}</p>
      <div className={`grid gap-3 ${set.groups.length === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
        {set.groups.map((g, i) => {
          let style = 'bg-white border-ice text-night hover:bg-ice'
          if (picked !== null) style = i === item[1] ? 'bg-green-50 border-green-400 text-green-700' : i === picked ? 'bg-red-50 border-red-400 text-red-600' : 'bg-white border-ice text-night/40'
          return (
            <button key={g} disabled={picked !== null} onClick={() => choose(i)} className={`px-2 py-4 rounded-xl border-2 text-sm font-semibold transition-colors ${style}`}>
              {g}
            </button>
          )
        })}
      </div>
      {picked !== null && (
        <>
          <Feedback ok={picked === item[1]}>
            {picked === item[1] ? '¡Correcto!' : <>"{item[0]}" va en <strong>{set.groups[item[1]]}</strong>.</>}
          </Feedback>
          <button className={primaryButton} onClick={() => { setPicked(null); setIndex(i => i + 1) }}>Siguiente</button>
        </>
      )}
    </GameFrame>
  )
}

export function CategorySort() {
  const { currentLevel } = useEnrollment()
  return (
    <GameData load={async () => {
      const set = shuffle(CATEGORIES[currentLevel])[0]
      return { ...set, order: shuffle(set.items) }
    }}>
      {(set, replay) => <CategoryRound set={set} onReplay={replay} />}
    </GameData>
  )
}

// ─── Grammar Snap ─────────────────────────────────────────────────────────────

const SNAP_SECONDS = 60

function SnapRound({ items, onReplay }: { items: { sentence: string; correct: string; options: string[] }[]; onReplay: () => void }) {
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState<string | null>(null)
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [failed, setFailed] = useState<string[]>([])
  const [timeLeft, setTimeLeft] = useState(SNAP_SECONDS)
  const over = timeLeft <= 0 || index >= items.length

  useEffect(() => {
    if (over) return
    const t = setInterval(() => setTimeLeft(s => s - 1), 1000)
    return () => clearInterval(t)
  }, [over])

  useEffect(() => {
    if (selected === null) return
    const t = setTimeout(() => { setSelected(null); setIndex(i => i + 1) }, 900)
    return () => clearTimeout(t)
  }, [selected])

  if (over) {
    return <ResultScreen gameName="Grammar Snap" gameId="grammar_snap" score={score} wordsFailed={failed} message={`Respondiste ${index} frases`} onPlayAgain={onReplay} />
  }

  const item = items[index]
  function choose(value: string) {
    if (selected !== null) return
    setSelected(value)
    if (value === item.correct) {
      setScore(s => s + 10 + Math.min(streak, 5) * 2)
      setStreak(s => s + 1)
    } else {
      setStreak(0)
      setFailed(f => [...f, item.sentence.replace('___', item.correct)])
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-6 flex flex-col gap-5">
      <div className="flex items-center justify-between text-sm">
        <span className={`font-semibold ${timeLeft <= 10 ? 'text-red-500' : 'text-night/60'}`}>⏱ {timeLeft}s</span>
        <span className="text-night/50">{streak >= 2 ? `🔥 Racha de ${streak}` : ''}</span>
        <span className="font-semibold text-glacier">{score} pts</span>
      </div>
      <div className="h-2 bg-ice rounded-full overflow-hidden">
        <div className="h-full gradient-glacier rounded-full transition-all" style={{ width: `${(timeLeft / SNAP_SECONDS) * 100}%` }} />
      </div>
      <p className={`${card} text-center font-heading font-bold text-xl text-night`}>
        {item.sentence.split('___').map((part, i, arr) => (
          <span key={i}>{part}{i < arr.length - 1 && <span className="text-glacier">{selected ?? '___'}</span>}</span>
        ))}
      </p>
      <Choices options={item.options.map(o => ({ value: o, label: o }))} correct={item.correct} selected={selected} onSelect={choose} />
      <p className="text-xs text-center text-night/40">Responde rápido: las rachas dan puntos extra.</p>
    </div>
  )
}

export function GrammarSnap() {
  const { currentLevel } = useEnrollment()
  return (
    <GameData load={async () => shuffle(SNAP[currentLevel]).map(([sentence, correct, wrong]) => ({ sentence, correct, options: shuffle([correct, ...wrong]) }))}>
      {(items, replay) => <SnapRound items={items} onReplay={replay} />}
    </GameData>
  )
}

// ─── Dictado de números ───────────────────────────────────────────────────────

const cleanNumber = (s: string) => s.replace(/[\s,$%]/g, '').replace(/^\./, '0.').replace(/\.0+$/, '').replace(/(\.\d*?)0+$/, '$1')

function NumberRound({ items, onReplay }: { items: NumberItem[]; onReplay: () => void }) {
  const [index, setIndex] = useState(0)
  const [given, setGiven] = useState<string | null>(null)
  const [score, setScore] = useState(0)
  const [failed, setFailed] = useState<string[]>([])
  const item = items[index]

  if (!item) {
    return <ResultScreen gameName="Dictado de números" gameId="number_dictation" score={Math.round((score / items.length) * 100)} wordsFailed={failed} onPlayAgain={onReplay} />
  }

  const ok = given !== null && [item.answer, ...item.alternatives].some(a => cleanNumber(a) === cleanNumber(given))
  function submit(v: string) {
    if (given !== null) return
    setGiven(v)
    if ([item.answer, ...item.alternatives].some(a => cleanNumber(a) === cleanNumber(v))) setScore(s => s + 1)
    else setFailed(f => [...f, item.answer])
  }

  return (
    <GameFrame step={index} total={items.length} score={score * 10} label="Número">
      <div className={`${card} flex flex-col items-center gap-3 text-center`}>
        <p className="text-xs font-semibold text-glacier uppercase tracking-wide">{item.kind}</p>
        <p className="text-sm text-night/60">Escucha y escríbelo con cifras.</p>
        <div className="flex flex-wrap justify-center gap-2">
          <ListenButton key={`a${index}`} text={item.say} />
          <ListenButton key={`b${index}`} text={item.say} label="Más lento" slow />
        </div>
      </div>
      <TextAnswer key={index} disabled={given !== null} placeholder="Ej.: 47" onSubmit={submit} />
      {given !== null && (
        <>
          <Feedback ok={ok}>
            {ok ? '¡Correcto!' : <>Era <strong>{item.answer}</strong>.</>}
            <span className="block text-xs opacity-80 mt-1">Se dijo: "{item.say}"</span>
          </Feedback>
          <button className={primaryButton} onClick={() => { setGiven(null); setIndex(i => i + 1) }}>Siguiente</button>
        </>
      )}
    </GameFrame>
  )
}

export function NumberDictation() {
  const { currentLevel } = useEnrollment()
  return (
    <GameData load={async () => numberRound(currentLevel)}>
      {(items, replay) => <NumberRound items={items} onReplay={replay} />}
    </GameData>
  )
}
