import type { Word, WordType, CEFRLevel, WordStatus, SavedWord } from '../../types'
import { allWords, savedWordsEnr1 } from './mockData'

const delay = (ms = 300) => new Promise<void>(r => setTimeout(r, ms))

// Track saved words per enrollment in memory (simulates DB)
const savedWordStore: Record<string, SavedWord[]> = {
  'enr-1': [...savedWordsEnr1],
  'enr-2': [],
}

// Simulate word status per enrollment
const wordStatusMap: Record<string, Record<string, WordStatus>> = {
  'enr-1': {
    'w-001': 'mastered',
    'w-002': 'mastered',
    'w-003': 'learning',
    'w-004': 'mastered',
    'w-005': 'learning',
    'w-006': 'learning',
    'w-007': 'mastered',
    'w-008': 'mastered',
    'w-009': 'new',
    'w-010': 'learning',
    'w-011': 'learning',
    'w-012': 'new',
  },
}

function getWordStatus(enrollmentId: string, wordId: string): WordStatus {
  return wordStatusMap[enrollmentId]?.[wordId] ?? 'new'
}

export async function getWords(
  enrollmentId: string,
  filters?: {
    type?: WordType
    level?: CEFRLevel
    status?: WordStatus
    search?: string
  },
): Promise<Word[]> {
  await delay(300)

  let result = [...allWords]

  if (filters?.type) {
    result = result.filter(w => w.type === filters.type)
  }
  if (filters?.level) {
    result = result.filter(w => w.level === filters.level)
  }
  if (filters?.status) {
    result = result.filter(w => getWordStatus(enrollmentId, w.id) === filters.status)
  }
  if (filters?.search) {
    const q = filters.search.toLowerCase()
    result = result.filter(
      w =>
        w.word.toLowerCase().includes(q) ||
        w.translation.toLowerCase().includes(q) ||
        w.exampleSentence.toLowerCase().includes(q),
    )
  }

  return result
}

export async function getWord(wordId: string): Promise<Word | null> {
  await delay(150)
  return allWords.find(w => w.id === wordId) ?? null
}

export async function getSavedWords(enrollmentId: string): Promise<SavedWord[]> {
  await delay(250)
  return savedWordStore[enrollmentId] ?? []
}

export async function saveWord(enrollmentId: string, wordId: string): Promise<SavedWord> {
  await delay(200)

  const word = allWords.find(w => w.id === wordId)
  if (!word) throw new Error(`Word ${wordId} not found`)

  const existing = (savedWordStore[enrollmentId] ?? []).find(sw => sw.wordId === wordId)
  if (existing) return existing

  const now = new Date().toISOString()
  const newSaved: SavedWord = {
    id: `sw-${Date.now()}`,
    enrollmentId,
    wordId,
    word,
    savedAt: now,
    nextReviewAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    reviewCount: 0,
    confidence: 1,
  }

  if (!savedWordStore[enrollmentId]) savedWordStore[enrollmentId] = []
  savedWordStore[enrollmentId].push(newSaved)

  return newSaved
}
