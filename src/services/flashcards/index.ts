import { supabase } from '../../lib/supabase'
import { addDays, localDate } from '../../lib/dates'
import { dueDateFor, nextSchedule, statusFor } from '../../lib/srs'
import type { Flashcard, FlashcardDeck, SRSRating, Word, WordType } from '../../types'
import { resolveWord } from '../words'

const DECK_NAMES: Record<WordType, string> = {
  daily_life: 'Vida diaria',
  personal: 'Personal',
  professional: 'Profesional',
  phrasal_verb: 'Phrasal verbs',
  collocation: 'Colocaciones',
  idiom: 'Expresiones',
  extra: 'Extra',
}

async function getCards(enrollmentId: string): Promise<Flashcard[]> {
  const [cards, words] = await Promise.all([
    supabase.from('flashcard_progress').select('*').eq('enrollment_id', enrollmentId).order('due_date'),
    supabase.from('word_status_records').select('word_id, word_data').eq('enrollment_id', enrollmentId),
  ])
  if (cards.error) throw new Error(cards.error.message)
  if (words.error) throw new Error(words.error.message)

  const data = new Map((words.data ?? []).map(w => [w.word_id as string, w.word_data as Word | null]))
  return (cards.data ?? []).flatMap((row): Flashcard[] => {
    const word = resolveWord({ word_id: row.word_id, word_data: data.get(row.word_id) ?? null })
    if (!word) return []
    return [{
      id: row.id,
      wordId: row.word_id,
      word,
      type: 'classic',
      front: word.word,
      back: word.translation,
      dueDate: row.due_date,
      interval: row.interval_days,
      easeFactor: Number(row.ease_factor),
      repetitions: row.repetitions,
      status: row.status,
    }]
  })
}

const isDue = (card: Flashcard) => new Date(card.dueDate) <= new Date()

export async function getDueCards(enrollmentId: string): Promise<Flashcard[]> {
  return (await getCards(enrollmentId)).filter(isDue)
}

export async function countDueCards(enrollmentId: string): Promise<number> {
  const { count, error } = await supabase
    .from('flashcard_progress')
    .select('*', { count: 'exact', head: true })
    .eq('enrollment_id', enrollmentId)
    .lte('due_date', new Date().toISOString())
  if (error) throw new Error(error.message)
  return count ?? 0
}

/** Un mazo con todo y uno por cada tipo de palabra que haya. */
export async function getDecks(enrollmentId: string): Promise<FlashcardDeck[]> {
  const cards = await getCards(enrollmentId)
  if (cards.length === 0) return []

  const toDeck = (id: string, name: string, deckCards: Flashcard[], wordType?: WordType): FlashcardDeck => ({
    id, name, wordType, cards: deckCards, pendingToday: deckCards.filter(isDue).length,
  })
  const types = [...new Set(cards.map(c => c.word.type))]
  return [
    toDeck('all', 'Todas', cards),
    ...types.map(t => toDeck(t, DECK_NAMES[t], cards.filter(c => c.word.type === t), t)),
  ]
}

const CONFIDENCE: Record<SRSRating, number> = { again: 1, hard: 2, good: 4, easy: 5 }

export async function rateCard(card: Flashcard, rating: SRSRating): Promise<void> {
  const { interval, easeFactor } = nextSchedule(rating, card)
  const dueDate = dueDateFor(interval)
  const status = statusFor(interval)

  const { data, error } = await supabase
    .from('flashcard_progress')
    .update({
      due_date: dueDate,
      interval_days: interval,
      ease_factor: easeFactor,
      repetitions: card.repetitions + 1,
      status,
      updated_at: new Date().toISOString(),
    })
    .eq('id', card.id)
    .select('enrollment_id')
    .single()
  if (error) throw new Error(error.message)

  const { error: wordError } = await supabase
    .from('word_status_records')
    .update({ status, next_review_at: dueDate, review_count: card.repetitions + 1, confidence: CONFIDENCE[rating] })
    .eq('enrollment_id', data.enrollment_id)
    .eq('word_id', card.wordId)
  if (wordError) throw new Error(wordError.message)
}

export interface ReviewStats {
  new: number
  learning: number
  mastered: number
  /** % de palabras repasadas que se recordaron la última vez; null si no hay repasos. */
  accuracy: number | null
  forecast: { date: string; count: number }[]
}

export async function getStats(enrollmentId: string): Promise<ReviewStats> {
  const [cards, reviewed] = await Promise.all([
    getCards(enrollmentId),
    supabase.from('word_status_records').select('confidence').eq('enrollment_id', enrollmentId).gt('review_count', 0),
  ])
  if (reviewed.error) throw new Error(reviewed.error.message)

  const count = (status: Flashcard['status']) => cards.filter(c => c.status === status).length
  const remembered = (reviewed.data ?? []).filter(r => r.confidence >= CONFIDENCE.good).length
  const total = reviewed.data?.length ?? 0

  const today = localDate()
  const dueDates = cards.map(c => {
    const date = localDate(new Date(c.dueDate))
    return date < today ? today : date // lo atrasado toca hoy
  })
  return {
    new: count('new'),
    learning: count('learning'),
    mastered: count('mastered'),
    accuracy: total > 0 ? Math.round((remembered / total) * 100) : null,
    forecast: Array.from({ length: 7 }, (_, i) => {
      const date = localDate(addDays(new Date(), i))
      return { date, count: dueDates.filter(d => d === date).length }
    }),
  }
}
