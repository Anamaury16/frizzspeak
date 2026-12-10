import { runTask, type LanguageName, type Level, type TaskOutput } from './index'

export type GeneratedFlashcard = TaskOutput<'flashcards'>['flashcards'][number]

export async function generateFlashcards(
  topic: string,
  level: Level = 'A1',
  count: number = 10,
  language: LanguageName = 'inglés',
): Promise<GeneratedFlashcard[]> {
  return (await runTask('flashcards', { topic, level, count, language })).flashcards
}
