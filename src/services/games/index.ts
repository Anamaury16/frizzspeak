import { supabase } from '../../lib/supabase'
import type { Game, GameRecord, GameId } from '../../types'
import { allGames } from './mockData'

function mapRecord(row: Record<string, unknown>): GameRecord {
  return {
    id: row.id as string,
    enrollmentId: row.enrollment_id as string,
    gameId: row.game_id as GameId,
    score: row.score as number,
    xpEarned: row.xp_earned as number,
    wordsFailed: (row.words_failed as string[]) ?? [],
    playedAt: row.played_at as string,
  }
}

/** El catálogo de juegos es estático — no va a BD */
export async function getGames(): Promise<Game[]> {
  return allGames
}

export async function getGameRecords(enrollmentId: string): Promise<GameRecord[]> {
  const { data, error } = await supabase
    .from('game_records')
    .select('*')
    .eq('enrollment_id', enrollmentId)
    .order('played_at', { ascending: false })

  if (error) throw new Error(error.message)
  return (data ?? []).map(mapRecord)
}

export async function getBestScore(enrollmentId: string, gameId: GameId): Promise<number | null> {
  const { data } = await supabase
    .from('game_records')
    .select('score')
    .eq('enrollment_id', enrollmentId)
    .eq('game_id', gameId)
    .order('score', { ascending: false })
    .limit(1)
    .maybeSingle()

  return data?.score ?? null
}

export async function saveGameRecord(
  enrollmentId: string,
  gameId: GameId,
  score: number,
  wordsFailed: string[],
): Promise<GameRecord> {
  const xpEarned = Math.floor(score / 10)

  const { data, error } = await supabase
    .from('game_records')
    .insert({ enrollment_id: enrollmentId, game_id: gameId, score, xp_earned: xpEarned, words_failed: wordsFailed })
    .select()
    .single()

  if (error) throw new Error(error.message)

  // Actualiza XP total en enrollment_stats
  await supabase.rpc('increment_xp', { p_enrollment_id: enrollmentId, p_xp: xpEarned })

  return mapRecord(data)
}
