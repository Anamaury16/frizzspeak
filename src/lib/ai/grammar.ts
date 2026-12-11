import { runTask, type LanguageName, type Level, type SpanishHelp, type TaskOutput } from './index'

export type GrammarCorrection = TaskOutput<'correction'>

export function correctGrammar(
  text: string,
  level: Level = 'A1',
  help: SpanishHelp = 'lots',
  language: LanguageName = 'inglés',
): Promise<GrammarCorrection> {
  return runTask('correction', { text, level, language, help }).then(withoutPunctuation)
}

/** Letras y números, en minúscula: lo que queda al quitar puntuación y mayúsculas. */
const lettersOnly = (s: string) => s.toLowerCase().normalize('NFD').replace(/[^\p{L}\p{N}]+/gu, '')

/**
 * La puntuación y las mayúsculas no se califican. Aunque el modelo tiene esa
 * instrucción, se descartan aquí las correcciones que solo cambian eso.
 */
function withoutPunctuation(result: GrammarCorrection): GrammarCorrection {
  const errors = result.errors.filter(e => e.type !== 'punctuation' && lettersOnly(e.original) !== lettersOnly(e.correction))
  if (errors.length === result.errors.length) return result
  return {
    ...result,
    errors,
    isCorrect: errors.length === 0,
    // Lo único que había eran detalles de puntuación: no deben bajar la nota.
    score: errors.length === 0 ? Math.max(result.score, 95) : result.score,
  }
}
