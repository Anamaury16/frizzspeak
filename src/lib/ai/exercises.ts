import { runTask, type LanguageName, type Level, type TaskOutput } from './index'

export type Exercise = TaskOutput<'exercises'>['exercises'][number]

export async function generateExercises(
  topic: string,
  level: Level = 'A1',
  count: number = 5,
  language: LanguageName = 'inglés',
): Promise<Exercise[]> {
  return (await runTask('exercises', { topic, level, count, language })).exercises
}
