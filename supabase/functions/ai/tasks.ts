import { z } from 'zod'

// Contrato de la IA: entradas permitidas, prompts y forma de cada respuesta.
// El frontend solo importa los TIPOS de este archivo; los prompts viven en el
// servidor para que la función no sirva como proxy abierto de las claves.

// ─── Entradas ─────────────────────────────────────────────────────────────────

const level = z.enum(['A1', 'A2', 'B1', 'B2', 'C1'])
const topic = z.string().trim().min(1).max(300)
const grammarFocus = z.string().trim().min(1).max(300)
const language = z.enum(['inglés', 'portugués', 'francés'])
const count = z.number().int().min(1).max(20)

// ─── Respuestas ───────────────────────────────────────────────────────────────

const InputSchema = z.object({
  inputType: z.enum(['dialogue', 'reading']),
  text: z.string(),
})

const VocabWordSchema = z.object({
  word: z.string(),
  translation: z.string(),
  ipa: z.string(),
  approximatePronunciation: z.string(),
  exampleSentence: z.string(),
  exampleTranslation: z.string(),
  tipLearn: z.string(),
  trap: z.string().optional(),
})

const VocabularySchema = z.object({
  words: z.array(VocabWordSchema),
})

const GrammarSchema = z.object({
  discoveryQuestion: z.string(),
  explanation: z.string(),
  examples: z.array(z.object({
    sentence: z.string(),
    translation: z.string(),
    highlight: z.string(),
  })),
  tip: z.string(),
})

const PracticeSchema = z.object({
  exercises: z.array(z.object({
    id: z.string(),
    type: z.enum(['multiple_choice', 'fill_blank', 'true_false']),
    prompt: z.string(),
    options: z.array(z.string()).optional(),
    correctAnswer: z.string(),
  })),
})

const SimulationSchema = z.object({
  character: z.string(),
  characterRole: z.string(),
  scenario: z.string(),
  turns: z.array(z.object({
    speaker: z.enum(['character', 'student']),
    text: z.string(),
  })),
})

const WritingSchema = z.object({
  prompt: z.string(),
  minWords: z.number(),
  hints: z.array(z.string()),
})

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

const FlashcardsSchema = z.object({
  flashcards: z.array(z.object({
    front: z.string(),
    back: z.string(),
    example: z.string(),
    hint: z.string().optional(),
    tags: z.array(z.string()),
  })),
})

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

const ExamQuestionSchema = z.object({
  type: z.enum(['multiple_choice', 'fill_blank', 'true_false']),
  prompt: z.string(),
  options: z.array(z.string()).optional(),
  correctAnswer: z.string(),
})

const ExamSchema = z.object({
  reading: z.object({ text: z.string(), questions: z.array(ExamQuestionSchema) }),
  listening: z.object({ script: z.string(), questions: z.array(ExamQuestionSchema) }),
  grammar: z.array(ExamQuestionSchema),
  vocabulary: z.array(ExamQuestionSchema),
  writing: z.object({ prompt: z.string(), minWords: z.number().int().min(20).max(150) }),
  simulation: z.object({ scenario: z.string(), questions: z.array(z.string()) }),
})

// ─── Tareas ───────────────────────────────────────────────────────────────────

type Provider = 'gemini' | 'groq'

function task<I extends z.ZodType, O extends z.ZodType>(t: {
  provider: Provider
  input: I
  output: O
  prompt: (input: z.infer<I>) => string
}) {
  return t
}

export const tasks = {
  input: task({
    provider: 'gemini',
    input: z.object({ topic, grammarFocus, level }),
    output: InputSchema,
    prompt: ({ topic, grammarFocus, level }) => `Generate an introductory English text for a ${level} student.

Topic: "${topic}"
Grammar focus: "${grammarFocus}"

Rules:
- For A1 or A2: generate a dialogue (inputType: "dialogue") with 4-6 lines using "A:" and "B:" prefixes
- For B1+: generate a short reading (inputType: "reading") of 80-120 words

The text must:
- Use vocabulary appropriate for ${level}
- Naturally illustrate the grammar focus: ${grammarFocus}
- Be about the topic: ${topic}
- Be set in a professional/workplace context`,
  }),

  vocabulary: task({
    provider: 'gemini',
    input: z.object({ topic, level, count }),
    output: VocabularySchema,
    prompt: ({ topic, level, count }) => `Generate ${count} English vocabulary words for a ${level} student about: "${topic}".

For each word include:
- word: the English word or phrase
- translation: Spanish translation
- ipa: IPA pronunciation between slashes /…/
- approximatePronunciation: approximate Spanish-style pronunciation, stressed syllable in CAPITALS (e.g. "HE-lo")
- exampleSentence: example sentence in English using the word in a work/professional context
- exampleTranslation: Spanish translation of the example sentence
- tipLearn: a memory trick or mnemonic in Spanish
- trap: (optional) common mistake or false friend in Spanish

Prioritize high-frequency vocabulary useful for professional life.
Adapt difficulty to ${level}.`,
  }),

  grammar: task({
    provider: 'gemini',
    input: z.object({ topic, grammarFocus, level }),
    output: GrammarSchema,
    prompt: ({ topic, grammarFocus, level }) => `Generate grammar block content in English for a ${level} student.

Topic: "${topic}"
Grammar focus: "${grammarFocus}"

Include:
- discoveryQuestion: a discovery question IN SPANISH asking the student to notice the pattern (e.g. "¿Qué notas sobre el verbo 'to be' en estas frases?")
- explanation: clear explanation IN SPANISH of the grammar rule
- examples: 3-4 English example sentences, each with:
  - sentence: the full English sentence
  - translation: Spanish translation
  - highlight: the key grammatical word/form to highlight (must be a substring of sentence)
- tip: practical tip IN SPANISH to remember or apply the rule

Adapt complexity to ${level}. Use professional/workplace context.`,
  }),

  practice: task({
    provider: 'gemini',
    input: z.object({ topic, grammarFocus, level, count }),
    output: PracticeSchema,
    prompt: ({ topic, grammarFocus, level, count }) => `Generate ${count} practice exercises in English for a ${level} student.

Topic: "${topic}"
Grammar focus: "${grammarFocus}"

Mix types: multiple_choice (4 options), fill_blank, true_false.
Exercises must reinforce the grammar focus.
IDs: p1, p2, p3... for practice / e1, e2, e3... for evaluation.

For multiple_choice: include the "options" field with exactly 4 choices.
For fill_blank: use ___ in the prompt to mark the blank.
For true_false: correctAnswer must be "true" or "false".`,
  }),

  simulation: task({
    provider: 'gemini',
    input: z.object({ topic, level }),
    output: SimulationSchema,
    prompt: ({ topic, level }) => `Generate a conversation simulation in English for a ${level} student about: "${topic}".

Rules:
- character: a realistic English-speaking name (e.g. "Sarah", "David", "Emma")
- characterRole: their role (e.g. "New colleague", "HR Manager", "Client")
- scenario: brief scenario description IN SPANISH
- turns: 6-8 alternating turns: character → student → character → student...
  - First turn MUST be from the character
  - Student turns have empty text "" (the user types their own response)
  - Character turns have the actual dialogue text in English

Adapt vocabulary and complexity to ${level}.
Topic: "${topic}"`,
  }),

  writing: task({
    provider: 'gemini',
    input: z.object({ topic, level }),
    output: WritingSchema,
    prompt: ({ topic, level }) => `Generate a writing prompt in English for a ${level} student about: "${topic}".

Include:
- prompt: the writing task IN SPANISH telling the student what to write in English
- minWords: minimum word count (30 for A1-A2, 50 for B1, 80 for B2-C1)
- hints: 2-3 helpful hints or suggested structures IN SPANISH to guide the student

The writing task should be realistic and practical for professional/daily life.`,
  }),

  exercises: task({
    provider: 'gemini',
    input: z.object({ topic, level, count, language }),
    output: ExercisesSchema,
    prompt: ({ topic, level, count, language }) => `Genera ${count} ejercicios variados de ${language} para nivel ${level} sobre: "${topic}".

Mezcla tipos: opción múltiple, completar espacios, y traducción.
Adapta dificultad al nivel ${level}. Los ejercicios deben ser prácticos y contextualizados.`,
  }),

  flashcards: task({
    provider: 'gemini',
    input: z.object({ topic, level, count, language }),
    output: FlashcardsSchema,
    prompt: ({ topic, level, count, language }) => `Genera ${count} flashcards de vocabulario de ${language} para un estudiante de nivel ${level} sobre el tema: "${topic}".

Cada flashcard debe tener:
- front: la palabra o frase en ${language}
- back: la traducción al español
- example: una oración de ejemplo en ${language} usando la palabra
- hint: una pista o truco para recordarla (opcional)
- tags: etiquetas de categoría (ej: ["verbo", "cotidiano"])

Adapta la complejidad al nivel ${level}. Prioriza vocabulario de alta frecuencia.`,
  }),

  exam: task({
    provider: 'gemini',
    input: z.object({ level, topics: z.array(topic).min(1).max(6), grammar: z.array(grammarFocus).min(1).max(6) }),
    output: ExamSchema,
    prompt: ({ level, topics, grammar }) => `Create an English level exam for a Spanish-speaking ${level} student.

Topics studied:
${topics.map((t) => `- ${t}`).join('\n')}
Grammar studied:
${grammar.map((g) => `- ${g}`).join('\n')}

Sections:
- reading: an original English text (60-90 words for A1-A2, 120-180 for B1+) and 5 comprehension questions about it
- listening: an original English monologue to be read aloud (50-80 words for A1-A2, 100-140 for B1+), on a different topic than the reading, and 5 comprehension questions about it
- grammar: 5 questions on the grammar studied
- vocabulary: 5 questions on vocabulary from the topics studied
- writing: a writing task whose instructions are IN SPANISH, and minWords (30 for A1-A2, 50 for B1, 80 for B2-C1)
- simulation: a scenario description IN SPANISH and exactly 3 questions IN ENGLISH that the other person asks the student

Question rules:
- Mix types: multiple_choice, true_false and fill_blank
- multiple_choice: exactly 4 different options, only one correct; correctAnswer must be copied exactly from options
- true_false: the prompt is a statement, not a question; correctAnswer is "true" or "false"
- fill_blank: use ___ in the prompt; correctAnswer is a single word and the sentence must allow only that word
- Every question must have one unambiguous answer. Keep the difficulty at ${level}.`,
  }),

  correction: task({
    provider: 'groq',
    input: z.object({ text: z.string().trim().min(1).max(5000), level, language }),
    output: CorrectionSchema,
    prompt: ({ text, level, language }) => `Eres un profesor de ${language} experto. Corrige el siguiente texto escrito por un estudiante de nivel ${level}.

Texto del estudiante: "${text}"

Proporciona correcciones detalladas, adaptadas al nivel ${level}. Sé constructivo y alentador.`,
  }),
}

export type TaskName = keyof typeof tasks
export type TaskInput<T extends TaskName> = z.infer<(typeof tasks)[T]['input']>
export type TaskOutput<T extends TaskName> = z.infer<(typeof tasks)[T]['output']>

// ─── Conversación ─────────────────────────────────────────────────────────────

export const ChatInputSchema = z.object({
  level,
  language,
  topic: topic.optional(),
  messages: z.array(z.object({
    role: z.enum(['user', 'assistant']),
    content: z.string().trim().min(1).max(2000),
  })).min(1).max(30),
})

export type ChatInput = z.infer<typeof ChatInputSchema>

export function chatSystemPrompt({ level, language, topic }: ChatInput): string {
  return `Eres un profesor de ${language} amigable y paciente que practica conversación con estudiantes de nivel ${level}.

Reglas:
- Responde SIEMPRE en ${language}, pero si el estudiante comete errores, corrígelos brevemente al final de tu respuesta entre corchetes [Corrección: ...]
- Adapta tu vocabulario y gramática al nivel ${level}
- Haz preguntas para mantener la conversación activa
- Sé alentador y positivo
${topic ? `- El tema de hoy es: ${topic}` : ''}
- Respuestas cortas (máx 3-4 oraciones)`
}
