import type { ExerciseQuestion } from '../types'

/** Se compara sin mayúsculas, puntuación, apóstrofos ni espacios de más: "Don't." = "dont". */
const normalize = (s: string) =>
  s.toLowerCase().replace(/[^\p{L}\p{N}\s]+/gu, '').replace(/\s+/g, ' ').trim()

export function isCorrectAnswer(question: { correctAnswer: string }, answer: string | undefined): boolean {
  return !!answer && normalize(answer) === normalize(question.correctAnswer)
}

export interface SimpleQuestion {
  id: string
  type: 'multiple_choice' | 'fill_blank' | 'true_false'
  prompt: string
  options?: string[]
  correctAnswer: string
  hint?: string
  explanation?: string
}

/**
 * La IA a veces devuelve preguntas imposibles de acertar (la respuesta no está
 * entre las opciones) o responde con la letra. Se corrigen o se descartan, y se
 * reasignan los ids porque pueden venir repetidos.
 */
export function cleanQuestions(
  questions: (Pick<ExerciseQuestion, 'type' | 'prompt' | 'options' | 'correctAnswer'> & { hint?: string; explanation?: string })[],
  idPrefix: string,
): SimpleQuestion[] {
  const result: SimpleQuestion[] = []
  for (const q of questions) {
    if (typeof q.correctAnswer !== 'string' || !q.correctAnswer.trim() || !q.prompt.trim()) continue
    const id = `${idPrefix}-${result.length + 1}`
    const answer = q.correctAnswer.trim()
    const extra = { ...(q.hint ? { hint: q.hint } : {}), ...(q.explanation ? { explanation: q.explanation } : {}) }

    if (q.type === 'multiple_choice') {
      const options = [...new Set(q.options ?? [])]
      const byText = options.find(o => normalize(o) === normalize(answer))
      const byLetter = /^[A-D]$/i.test(answer) ? options[answer.toUpperCase().charCodeAt(0) - 65] : undefined
      const correctAnswer = byText ?? byLetter
      if (options.length < 2 || !correctAnswer) continue
      result.push({ id, type: q.type, prompt: q.prompt, options, correctAnswer, ...extra })
    } else if (q.type === 'true_false') {
      const value = normalize(answer)
      const correctAnswer = ['true', 'verdadero'].includes(value) ? 'true' : ['false', 'falso'].includes(value) ? 'false' : null
      if (correctAnswer) result.push({ id, type: q.type, prompt: q.prompt, correctAnswer, ...extra })
    } else if (q.type === 'fill_blank') {
      result.push({ id, type: q.type, prompt: q.prompt, correctAnswer: answer, ...extra })
    }
  }
  return result
}
