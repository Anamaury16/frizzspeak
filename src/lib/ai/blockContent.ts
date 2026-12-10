import { generateObject } from 'ai'
import { z } from 'zod'
import { geminiFlash } from './index'

// ─── Input Block (Dialogue / Reading) ─────────────────────────────────────────

const InputSchema = z.object({
  inputType: z.enum(['dialogue', 'reading']),
  text: z.string(),
})

export type GeneratedInput = z.infer<typeof InputSchema>

export async function generateBlockInput(
  topic: string,
  grammarFocus: string,
  level: string,
): Promise<GeneratedInput> {
  const { object } = await generateObject({
    model: geminiFlash,
    schema: InputSchema,
    prompt: `Generate an introductory English text for a ${level} student.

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
  })
  return object
}

// ─── Vocabulary Block ──────────────────────────────────────────────────────────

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

export type GeneratedVocabWord = z.infer<typeof VocabWordSchema>

export async function generateBlockVocabulary(
  topic: string,
  level: string,
  count = 8,
): Promise<GeneratedVocabWord[]> {
  const { object } = await generateObject({
    model: geminiFlash,
    schema: VocabularySchema,
    prompt: `Generate ${count} English vocabulary words for a ${level} student about: "${topic}".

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
  })
  return object.words
}

// ─── Grammar Block ─────────────────────────────────────────────────────────────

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

export type GeneratedGrammar = z.infer<typeof GrammarSchema>

export async function generateBlockGrammar(
  topic: string,
  grammarFocus: string,
  level: string,
): Promise<GeneratedGrammar> {
  const { object } = await generateObject({
    model: geminiFlash,
    schema: GrammarSchema,
    prompt: `Generate grammar block content in English for a ${level} student.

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
  })
  return object
}

// ─── Practice Exercises ────────────────────────────────────────────────────────

const PracticeSchema = z.object({
  exercises: z.array(z.object({
    id: z.string(),
    type: z.enum(['multiple_choice', 'fill_blank', 'true_false']),
    prompt: z.string(),
    options: z.array(z.string()).optional(),
    correctAnswer: z.string(),
  })),
})

export type GeneratedExercise = z.infer<typeof PracticeSchema>['exercises'][number]

export async function generateBlockPractice(
  topic: string,
  grammarFocus: string,
  level: string,
  count = 4,
): Promise<GeneratedExercise[]> {
  const { object } = await generateObject({
    model: geminiFlash,
    schema: PracticeSchema,
    prompt: `Generate ${count} practice exercises in English for a ${level} student.

Topic: "${topic}"
Grammar focus: "${grammarFocus}"

Mix types: multiple_choice (4 options), fill_blank, true_false.
Exercises must reinforce the grammar focus.
IDs: p1, p2, p3... for practice / e1, e2, e3... for evaluation.

For multiple_choice: include the "options" field with exactly 4 choices.
For fill_blank: use ___ in the prompt to mark the blank.
For true_false: correctAnswer must be "true" or "false".`,
  })
  return object.exercises
}

// ─── Simulation Block ──────────────────────────────────────────────────────────

const SimulationSchema = z.object({
  character: z.string(),
  characterRole: z.string(),
  scenario: z.string(),
  turns: z.array(z.object({
    speaker: z.enum(['character', 'student']),
    text: z.string(),
  })),
})

export type GeneratedSimulation = z.infer<typeof SimulationSchema>

export async function generateBlockSimulation(
  topic: string,
  level: string,
): Promise<GeneratedSimulation> {
  const { object } = await generateObject({
    model: geminiFlash,
    schema: SimulationSchema,
    prompt: `Generate a conversation simulation in English for a ${level} student about: "${topic}".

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
  })
  return object
}

// ─── Writing Prompt ────────────────────────────────────────────────────────────

const WritingSchema = z.object({
  prompt: z.string(),
  minWords: z.number(),
  hints: z.array(z.string()),
})

export type GeneratedWriting = z.infer<typeof WritingSchema>

export async function generateBlockWriting(
  topic: string,
  level: string,
): Promise<GeneratedWriting> {
  const { object } = await generateObject({
    model: geminiFlash,
    schema: WritingSchema,
    prompt: `Generate a writing prompt in English for a ${level} student about: "${topic}".

Include:
- prompt: the writing task IN SPANISH telling the student what to write in English
- minWords: minimum word count (30 for A1-A2, 50 for B1, 80 for B2-C1)
- hints: 2-3 helpful hints or suggested structures IN SPANISH to guide the student

The writing task should be realistic and practical for professional/daily life.`,
  })
  return object
}
