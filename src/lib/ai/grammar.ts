import { generateObject } from 'ai'
import { z } from 'zod'
import { groqLlama } from './index'

const CorrectionSchema = z.object({
  isCorrect: z.boolean(),
  correctedText: z.string(),
  errors: z.array(z.object({
    original: z.string(),
    correction: z.string(),
    explanation: z.string(),
    type: z.enum(['grammar', 'spelling', 'vocabulary', 'punctuation', 'style']),
  })),
  score: z.number().min(0).max(100),
  overallFeedback: z.string(),
})

export type GrammarCorrection = z.infer<typeof CorrectionSchema>

export async function correctGrammar(
  text: string,
  level: string = 'A1',
  language: string = 'inglés',
): Promise<GrammarCorrection> {
  const { object } = await generateObject({
    model: groqLlama,
    schema: CorrectionSchema,
    prompt: `Eres un profesor de ${language} experto. Corrige el siguiente texto escrito por un estudiante de nivel ${level}.

Texto del estudiante: "${text}"

Proporciona correcciones detalladas, adaptadas al nivel ${level}. Sé constructivo y alentador.`,
  })
  return object
}
