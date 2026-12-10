import { runTask, type LanguageName, type Level, type TaskOutput } from './index'

export type GrammarCorrection = TaskOutput<'correction'>

export function correctGrammar(
  text: string,
  level: Level = 'A1',
  language: LanguageName = 'inglés',
): Promise<GrammarCorrection> {
  return runTask('correction', { text, level, language })
}
