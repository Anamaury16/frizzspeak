import type { Flashcard, FlashcardDeck, SRSRating } from '../../types'
import { allDecksEnr1 } from './mockData'

const delay = (ms = 300) => new Promise<void>(r => setTimeout(r, ms))

// In-memory deck store per enrollment
const deckStore: Record<string, FlashcardDeck[]> = {
  'enr-1': allDecksEnr1.map(d => ({ ...d, cards: [...d.cards] })),
  'enr-2': [],
}

// SRS interval calculation (simplified SM-2)
function calculateNextReview(rating: SRSRating, interval: number, easeFactor: number) {
  const ratingMap: Record<SRSRating, number> = { again: 0, hard: 1, good: 2, easy: 3 }
  const q = ratingMap[rating]

  let newEase = easeFactor + (0.1 - (3 - q) * (0.08 + (3 - q) * 0.02))
  newEase = Math.max(1.3, newEase)

  let newInterval: number
  if (q < 2) {
    newInterval = 1
  } else if (interval === 0) {
    newInterval = 1
  } else if (interval === 1) {
    newInterval = 6
  } else {
    newInterval = Math.round(interval * newEase)
  }

  const nextReviewAt = new Date(Date.now() + newInterval * 24 * 60 * 60 * 1000).toISOString()
  return { nextReviewAt, interval: newInterval, easeFactor: newEase }
}

export async function getDecks(enrollmentId: string): Promise<FlashcardDeck[]> {
  await delay(300)
  return deckStore[enrollmentId] ?? []
}

export async function getDeck(enrollmentId: string, deckId: string): Promise<FlashcardDeck | null> {
  await delay(200)
  const decks = deckStore[enrollmentId] ?? []
  return decks.find(d => d.id === deckId) ?? null
}

export async function getDueCards(enrollmentId: string): Promise<Flashcard[]> {
  await delay(250)
  const now = new Date().toISOString()
  const decks = deckStore[enrollmentId] ?? []
  const seen = new Set<string>()
  const due: Flashcard[] = []

  for (const deck of decks) {
    for (const card of deck.cards) {
      if (!seen.has(card.id) && card.dueDate <= now) {
        seen.add(card.id)
        due.push(card)
      }
    }
  }

  return due
}

export async function rateCard(
  cardId: string,
  rating: SRSRating,
): Promise<{ nextReviewAt: string; interval: number }> {
  await delay(150)

  // Find the card across all enrollments
  for (const enrollmentId of Object.keys(deckStore)) {
    for (const deck of deckStore[enrollmentId]) {
      const cardIdx = deck.cards.findIndex(c => c.id === cardId)
      if (cardIdx !== -1) {
        const card = deck.cards[cardIdx]
        const { nextReviewAt, interval, easeFactor } = calculateNextReview(
          rating,
          card.interval,
          card.easeFactor,
        )
        deck.cards[cardIdx] = {
          ...card,
          dueDate: nextReviewAt,
          interval,
          easeFactor,
          repetitions: card.repetitions + 1,
          status: interval >= 21 ? 'mastered' : 'learning',
        }
        return { nextReviewAt, interval }
      }
    }
  }

  throw new Error(`Card ${cardId} not found`)
}

export async function getStats(enrollmentId: string): Promise<{
  new: number
  learning: number
  mastered: number
  accuracy: number
  forecast: { date: string; count: number }[]
}> {
  await delay(200)

  const decks = deckStore[enrollmentId] ?? []
  const seen = new Set<string>()
  let newCount = 0
  let learningCount = 0
  let masteredCount = 0

  for (const deck of decks) {
    for (const card of deck.cards) {
      if (seen.has(card.id)) continue
      seen.add(card.id)
      if (card.status === 'new') newCount++
      else if (card.status === 'learning') learningCount++
      else if (card.status === 'mastered') masteredCount++
    }
  }

  // Mock accuracy based on enrollment
  const accuracy = enrollmentId === 'enr-1' ? 72 : 85

  // Forecast next 7 days
  const forecast: { date: string; count: number }[] = []
  const base = new Date('2026-11-02')
  const counts = [13, 5, 8, 3, 10, 6, 4]
  for (let i = 0; i < 7; i++) {
    const d = new Date(base)
    d.setDate(d.getDate() + i)
    forecast.push({ date: d.toISOString().split('T')[0], count: counts[i] })
  }

  return { new: newCount, learning: learningCount, mastered: masteredCount, accuracy, forecast }
}
