import { generateObject } from 'ai'
import { z } from 'zod'
import { geminiFlash } from './index'

const ExercisesSchema = z.object({
  exercises: z.array(z.discriminatedUnion('type', [
    z.object({
      type: z.literal('multiple_choice'),
      question: z.string(),
      options: z.array(z.string()).length(4),
      correctIndex: z.number().min(0).max(3),
      explanation: z.string(),
    }),
    z.object({
      type: z.literal('fill_blank'),
      sentence: z.string(),
      blank: z.string(),
      answer: z.string(),
      hint: z.string().optional(),
    }),
    z.object({
      type: z.literal('translation'),
      sourceText: z.string(),
      sourceLang: z.string(),
      targetLang: z.string(),
      answer: z.string(),
      acceptedVariants: z.array(z.string()),
    }),
  ])),
})

export type Exercise = z.infer<typeof ExercisesSchema>['exercises'][number]

export async function generateExercises(
  topic: string,
  level: string = 'A1',
  count: number = 5,
  language: string = 'inglés',
): Promise<Exercise[]> {
  const { object } = await generateObject({
    model: geminiFlash,
    schema: ExercisesSchema,
    prompt: `Genera ${count} ejercicios variados de ${language} para nivel ${level} sobre: "${topic}".

Mezcla tipos: opción múltiple, completar espacios, y traducción.
Adapta dificultad al nivel ${level}. Los ejercicios deben ser prácticos y contextualizados.`,
  })
  return object.exercises
}
