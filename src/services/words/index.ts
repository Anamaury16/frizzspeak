import { supabase } from '../../lib/supabase'
import type { Word, WordStatus } from '../../types'
import { allWords } from './mockData'

// El catálogo básico es estático; las palabras que genera la IA se guardan por
// usuario, con su contenido, en word_status_records.

const catalog = new Map(allWords.map(w => [w.id, w]))

/** Id estable a partir del texto, para que la misma palabra no se guarde dos veces. */
export function wordIdFor(text: string): string {
  const clean = text.toLowerCase().trim()
  const known = allWords.find(w => w.word.toLowerCase() === clean)
  return known?.id ?? `ai-${clean.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`
}

export interface LearnedWord {
  word: Word
  status: WordStatus
  saved: boolean
  nextReviewAt?: string
}

interface WordRow {
  word_id: string
  status: WordStatus
  next_review_at: string
  word_data: Word | null
}

/** El contenido guardado manda; si falta, se usa el del catálogo. */
export function resolveWord(row: { word_id: string; word_data: Word | null }): Word | null {
  return row.word_data ?? catalog.get(row.word_id) ?? null
}

/** Catálogo completo más las palabras propias, con su estado de aprendizaje. */
export async function getWords(enrollmentId: string): Promise<LearnedWord[]> {
  const { data, error } = await supabase
    .from('word_status_records')
    .select('word_id, status, next_review_at, word_data')
    .eq('enrollment_id', enrollmentId)
    .order('saved_at', { ascending: false })
  if (error) throw new Error(error.message)

  const rows = (data ?? []) as WordRow[]
  const savedIds = new Set(rows.map(r => r.word_id))
  const mine = rows.flatMap((row): LearnedWord[] => {
    const word = resolveWord(row)
    return word ? [{ word, status: row.status, saved: true, nextReviewAt: row.next_review_at }] : []
  })
  const rest = allWords
    .filter(w => !savedIds.has(w.id))
    .map((word): LearnedWord => ({ word, status: 'new', saved: false }))
  return [...mine, ...rest]
}

export async function getWord(enrollmentId: string, wordId: string): Promise<LearnedWord | null> {
  const { data, error } = await supabase
    .from('word_status_records')
    .select('word_id, status, next_review_at, word_data')
    .eq('enrollment_id', enrollmentId)
    .eq('word_id', wordId)
    .maybeSingle()
  if (error) throw new Error(error.message)

  const row = data as WordRow | null
  const word = row ? resolveWord(row) : catalog.get(wordId)
  if (!word) return null
  return { word, status: row?.status ?? 'new', saved: row !== null, nextReviewAt: row?.next_review_at }
}

/** Guarda palabras y las agrega al repaso. Las que ya estaban conservan su avance. */
/** Ids de las palabras que el estudiante ya tiene guardadas. */
export async function getSavedWordIds(enrollmentId: string): Promise<Set<string>> {
  const { data, error } = await supabase.from('word_status_records').select('word_id').eq('enrollment_id', enrollmentId)
  if (error) throw new Error(error.message)
  return new Set((data ?? []).map(r => r.word_id as string))
}

export async function saveWords(enrollmentId: string, words: Word[]): Promise<void> {
  const unique = [...new Map(words.map(w => [w.id, w])).values()]
  if (unique.length === 0) return
  const options = { onConflict: 'enrollment_id,word_id', ignoreDuplicates: true }

  const { error } = await supabase.from('word_status_records').upsert(
    unique.map(w => ({ enrollment_id: enrollmentId, word_id: w.id, word_data: w })),
    options,
  )
  if (error) throw new Error(error.message)

  const { error: cardError } = await supabase.from('flashcard_progress').upsert(
    unique.map(w => ({ enrollment_id: enrollmentId, word_id: w.id, interval_days: 0 })),
    options,
  )
  if (cardError) throw new Error(cardError.message)
}
