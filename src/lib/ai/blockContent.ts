import { runTask, type Level, type SpanishHelp, type TaskOutput } from './index'

export type GeneratedInput = TaskOutput<'input'>
export type GeneratedVocabWord = TaskOutput<'vocabulary'>['words'][number]
export type GeneratedGrammar = TaskOutput<'grammar'>
export type GeneratedExercise = TaskOutput<'practice'>['exercises'][number]
export type GeneratedSimulation = TaskOutput<'simulation'>
export type GeneratedWriting = TaskOutput<'writing'>

export const WORDS_PER_BLOCK = 8

export async function generateBlockInput(topic: string, grammarFocus: string, level: Level): Promise<GeneratedInput> {
  const result = await runTask('input', { topic, grammarFocus, level })
  // A veces el salto de línea llega escrito como "\n" y el diálogo no se separaría.
  return { ...result, text: result.text.replace(/\n/g, '\n') }
}

export async function generateBlockVocabulary(topic: string, level: Level, count = WORDS_PER_BLOCK): Promise<GeneratedVocabWord[]> {
  return (await runTask('vocabulary', { topic, level, count })).words
}

export function generateBlockGrammar(topic: string, grammarFocus: string, level: Level, help: SpanishHelp): Promise<GeneratedGrammar> {
  return runTask('grammar', { topic, grammarFocus, level, help })
}

export async function generateBlockPractice(
  topic: string,
  grammarFocus: string,
  level: Level,
  count = 4,
  help: SpanishHelp = 'lots',
): Promise<GeneratedExercise[]> {
  return (await runTask('practice', { topic, grammarFocus, level, count, help })).exercises
}

export function generateBlockSimulation(topic: string, level: Level): Promise<GeneratedSimulation> {
  return runTask('simulation', { topic, level })
}

export function generateBlockWriting(topic: string, level: Level, help: SpanishHelp): Promise<GeneratedWriting> {
  return runTask('writing', { topic, level, help })
}
