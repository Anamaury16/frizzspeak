import { generateObject } from 'ai'
import { z } from 'zod'
import { geminiFlash } from './index'

const FlashcardsSchema = z.object({
  flashcards: z.array(z.object({
    front: z.string(),
    back: z.string(),
    example: z.string(),
    hint: z.string().optional(),
    tags: z.array(z.string()),
  })),
})

export type GeneratedFlashcard = z.infer<typeof FlashcardsSchema>['flashcards'][number]

export async function generateFlashcards(
  topic: string,
  level: string = 'A1',
  count: number = 10,
  language: string = 'inglés',
): Promise<GeneratedFlashcard[]> {
  const { object } = await generateObject({
    model: geminiFlash,
    schema: FlashcardsSchema,
    prompt: `Genera ${count} flashcards de vocabulario de ${language} para un estudiante de nivel ${level} sobre el tema: "${topic}".

Cada flashcard debe tener:
- front: la palabra o frase en ${language}
- back: la traducción al español
- example: una oración de ejemplo en ${language} usando la palabra
- hint: una pista o truco para recordarla (opcional)
- tags: etiquetas de categoría (ej: ["verbo", "cotidiano"])

Adapta la complejidad al nivel ${level}. Prioriza vocabulario de alta frecuencia.`,
  })
  return object.flashcards
}
