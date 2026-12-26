import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Gamepad2, Trophy, Clock, Zap } from 'lucide-react'
import { getGames, getGameRecords } from '../../services/games'
import PageHeader from '../../components/layout/PageHeader'
import type { Game, GameRecord, GameId } from '../../types'
import SkeletonCard from '../../components/ui/SkeletonCard'
import { GAME_STEPS } from './difficulty'
import { useEnrollment } from '../../contexts/AuthContext'

const GAME_ICONS: Record<string, string> = {
  word_rush: '⚡',
  wordle: '🔤',
  phrasal_verb_builder: '🔗',
  listening_bingo: '🎧',
  hangman: '🎯',
  error_detective: '🔍',
  story_order: '📖',
  sentence_builder: '🧩',
  escape_room: '🚪',
  stress_hunter: '🎵',
  collocation_match: '🤝',
  boss_battle: '⚔️',
  definition_match: '🔗',
  category_sort: '🗂️',
  grammar_snap: '⚡',
  number_dictation: '🔢',
}

export default function JuegosPage() {
  const navigate = useNavigate()
  const { id: enrollmentId, currentLevel } = useEnrollment()
  const [games, setGames] = useState<Game[]>([])
  const [records, setRecords] = useState<GameRecord[]>([])
  const [bestScores, setBestScores] = useState<Partial<Record<GameId, number>>>({})
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const [gamesData, recordsData] = await Promise.all([getGames(), getGameRecords(enrollmentId)])
        if (cancelled) return
        const best: Partial<Record<GameId, number>> = {}
        for (const r of recordsData) best[r.gameId] = Math.max(best[r.gameId] ?? 0, r.score)
        setGames(gamesData)
        setRecords(recordsData)
        setBestScores(best)
      } catch (err) {
        console.error(err)
        if (!cancelled) setFailed(true)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [enrollmentId])

  const totalXP = records.reduce((sum, r) => sum + r.xpEarned, 0)

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 md:px-6 py-6 pb-24">
        <h1 className="font-heading font-bold text-2xl text-night mb-6">Juegos</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} lines={3} />
          ))}
        </div>
      </div>
    )
  }

  return (
    <>
    <PageHeader title="Juegos" subtitle="Practica con juegos. Gana XP." />
    <div className="max-w-6xl mx-auto px-4 md:px-6 py-6 pb-24">

      {failed && (
        <p className="text-sm text-error bg-error/10 rounded-2xl p-4 mb-6">
          No pudimos cargar los juegos. Revisa tu conexión y recarga la página.
        </p>
      )}

      {/* Stats row */}
      <div className="grid grid-cols-2 gap-3 mb-8">
        <div className="bg-white rounded-2xl border border-ice p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-glacier/10 flex items-center justify-center shrink-0">
            <Zap className="w-5 h-5 text-glacier" />
          </div>
          <div>
            <p className="font-heading font-bold text-xl text-glacier">{totalXP}</p>
            <p className="text-xs text-night/50">XP ganada</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-ice p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-glacier/10 flex items-center justify-center shrink-0">
            <Gamepad2 className="w-5 h-5 text-glacier" />
          </div>
          <div>
            <p className="font-heading font-bold text-xl text-glacier">{records.length}</p>
            <p className="text-xs text-night/50">Partidas jugadas</p>
          </div>
        </div>
      </div>

      <p className="text-sm text-night/60 mb-6">
        Todos los juegos se adaptan a tu nivel: <strong className="text-glacier">{currentLevel}</strong>. Van de lo más sencillo a lo más exigente.
      </p>

      {GAME_STEPS.map(step => (
      <section key={step.title} className="mb-8">
        <h2 className="font-heading font-bold text-night">{step.title}</h2>
        <p className="text-sm text-night/50 mb-3">{step.hint}</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {step.games.flatMap(id => games.find(g => g.id === id) ?? []).map(game => {
            const best = bestScores[game.id]
            return (
              <button
                key={game.id}
                onClick={() => navigate(`/juegos/${game.id}`)}
                className="gradient-aurora rounded-2xl p-5 text-left hover:opacity-90 active:scale-[0.98] transition-all focus:outline-none focus:ring-2 focus:ring-glacier/50 group"
              >
                <div className="text-3xl mb-3">{GAME_ICONS[game.id] ?? '🎮'}</div>
                <h3 className="font-heading font-bold text-white text-base leading-tight mb-1">
                  {game.name}
                </h3>
                <p className="text-white/75 text-xs leading-relaxed mb-4">
                  {game.description}
                </p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 text-white/70 text-xs">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      ~{game.durationMinutes} min
                    </span>
                  </div>
                  {best != null && (
                    <span className="flex items-center gap-1 text-xs text-white/80 bg-white/20 rounded-full px-2 py-0.5">
                      <Trophy className="w-3 h-3" />
                      {best} pts
                    </span>
                  )}
                </div>
              </button>
            )
          })}
        </div>
      </section>
      ))}

    </div>
    </>
  )
}
