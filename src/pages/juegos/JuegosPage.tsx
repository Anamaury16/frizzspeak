import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Gamepad2, Trophy, Clock, Lock, Zap } from 'lucide-react'
import { getGames, getGameRecords, getBestScore } from '../../services/games'
import PageHeader from '../../components/layout/PageHeader'
import type { Game, GameRecord, GameId } from '../../types'
import SkeletonCard from '../../components/ui/SkeletonCard'
import { useAuth } from '../../contexts/AuthContext'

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
}

export default function JuegosPage() {
  const navigate = useNavigate()
  const { enrollmentId } = useAuth()
  const [games, setGames] = useState<Game[]>([])
  const [records, setRecords] = useState<GameRecord[]>([])
  const [bestScores, setBestScores] = useState<Partial<Record<GameId, number | null>>>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    async function load() {
      const [gamesData, recordsData] = await Promise.all([
        getGames(),
        getGameRecords(enrollmentId ?? 'enr-1'),
      ])
      if (cancelled) return

      setGames(gamesData)
      setRecords(recordsData)

      // Load best scores for available games
      const availableGames = gamesData.filter(g => g.available)
      const scores: Partial<Record<GameId, number | null>> = {}
      await Promise.all(
        availableGames.map(async g => {
          scores[g.id] = await getBestScore(enrollmentId ?? 'enr-1', g.id)
        }),
      )
      if (!cancelled) {
        setBestScores(scores)
        setLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [])

  const totalXP = records.reduce((sum, r) => sum + r.xpEarned, 0)
  const availableGames = games.filter(g => g.available)
  const comingSoonGames = games.filter(g => g.comingSoon)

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

      {/* Available games */}
      <section className="mb-8">
        <h2 className="font-heading font-semibold text-base text-night/60 uppercase tracking-wide text-xs mb-3">
          Disponibles
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {availableGames.map(game => {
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

      {/* Coming soon games */}
      <section>
        <h2 className="font-heading font-semibold text-xs text-night/60 uppercase tracking-wide mb-3">
          Próximamente
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {comingSoonGames.map(game => (
            <div
              key={game.id}
              className="bg-white rounded-2xl border border-ice p-5 opacity-60"
            >
              <div className="flex items-start justify-between mb-2">
                <span className="text-2xl">{GAME_ICONS[game.id] ?? '🎮'}</span>
                <span className="text-[10px] font-semibold bg-ice text-glacier rounded-full px-2 py-0.5 flex items-center gap-1">
                  <Lock className="w-2.5 h-2.5" />
                  Próximamente
                </span>
              </div>
              <h3 className="font-heading font-semibold text-night text-sm mb-1">{game.name}</h3>
              <p className="text-night/40 text-xs leading-relaxed mb-3">{game.description}</p>
              <div className="flex items-center gap-1 text-night/40 text-xs">
                <Clock className="w-3 h-3" />
                ~{game.durationMinutes} min
              </div>
            </div>
          ))}
        </div>
      </section>

    </div>
    </>
  )
}
