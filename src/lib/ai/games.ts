import { runTask, type Level, type TaskOutput } from './index'

export interface ErrorItem {
  sentence: string
  wrongWord: string
  correction: string
  explanation: string
}
export type Story = TaskOutput<'gameStory'>
export type EscapeRoomContent = TaskOutput<'gameEscape'>

function assertAtLeast<T>(items: T[], min: number): T[] {
  if (items.length < min) throw new Error('La IA devolvió un juego incompleto')
  return items
}

const sameText = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase()

/** Quita puntuación alrededor de una palabra, sin tocar apóstrofos internos. */
export const bareWord = (word: string) => word.replace(/^[^\p{L}\d]+|[^\p{L}\d]+$/gu, '')

/**
 * El error se deduce comparando la frase buena con la mala. Así la corrección
 * siempre cuadra, y se descartan los casos en que cambia más de una palabra.
 */
function toErrorItem(raw: TaskOutput<'gameErrors'>['items'][number]): ErrorItem | null {
  const right = raw.correctSentence.trim().split(/\s+/)
  const wrong = raw.wrongSentence.trim().split(/\s+/)
  if (right.length !== wrong.length) return null
  const changed = right.flatMap((w, i) => (sameText(bareWord(w), bareWord(wrong[i])) ? [] : [i]))
  if (changed.length !== 1) return null

  const wrongWord = bareWord(wrong[changed[0]])
  const correction = bareWord(right[changed[0]])
  // Si la palabra se repite en la frase no se sabría cuál señalar.
  if (wrong.filter(w => sameText(bareWord(w), wrongWord)).length !== 1) return null
  return {
    sentence: wrong.join(' '),
    wrongWord,
    correction,
    explanation: raw.explanation,
  }
}

export async function generateErrors(level: Level): Promise<ErrorItem[]> {
  const { items } = await runTask('gameErrors', { level })
  return assertAtLeast(items.flatMap(i => toErrorItem(i) ?? []), 3).slice(0, 6)
}

export async function generateStory(level: Level): Promise<Story> {
  const story = await runTask('gameStory', { level })
  return { ...story, sentences: assertAtLeast([...new Set(story.sentences)], 4) }
}

export async function generateEscapeRoom(level: Level): Promise<EscapeRoomContent> {
  const room = await runTask('gameEscape', { level })
  return { ...room, puzzles: assertAtLeast(room.puzzles.filter(p => p.options.includes(p.correctAnswer)), 3) }
}
