import type { CEFRLevel } from '../../types'

// Lecciones extra: gramática y temas prácticos escritos a mano, con ejercicios
// fijos. No dependen de la IA, así que siempre son correctos y claros.

export type LessonCategory = 'grammar' | 'practical'

export interface LessonExample {
  en: string
  es: string
}

export interface LessonSection {
  title: string
  /** Explicación en español. Los saltos de línea separan párrafos. */
  body: string
  table?: { head: string[]; rows: string[][] }
  examples?: LessonExample[]
}

export interface LessonMistake {
  wrong: string
  right: string
  why: string
}

export type LessonExercise =
  | { type: 'choice'; prompt: string; options: string[]; answer: string; explanation: string }
  /** Respuesta escrita: vale cualquiera de las respuestas aceptadas. */
  | { type: 'fill'; prompt: string; answers: string[]; explanation: string }
  /** Unir cada elemento de la izquierda con el de la derecha. */
  | { type: 'match'; prompt: string; pairs: [left: string, right: string][]; explanation?: string }
  /** Ordenar las palabras: `words` está en el orden correcto. */
  | { type: 'order'; prompt: string; words: string[]; explanation: string }
  /** Escuchar y escribir lo que se oye. */
  | { type: 'listen'; prompt: string; say: string; answers: string[]; explanation: string }

export interface ExtraLesson {
  id: string
  title: string
  subtitle: string
  level: CEFRLevel
  category: LessonCategory
  icon: string
  minutes: number
  intro: string
  sections: LessonSection[]
  mistakes?: LessonMistake[]
  exercises: LessonExercise[]
}
