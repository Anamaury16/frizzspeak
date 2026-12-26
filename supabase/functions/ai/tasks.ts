import { z } from 'zod'

// Contrato de la IA: entradas permitidas, prompts y forma de cada respuesta.
// El frontend solo importa los TIPOS de este archivo; los prompts viven en el
// servidor para que la función no sirva como proxy abierto de las claves.

// ─── Entradas ─────────────────────────────────────────────────────────────────

const level = z.enum(['A1', 'A2', 'B1', 'B2', 'C1'])
const topic = z.string().trim().min(1).max(300)
const grammarFocus = z.string().trim().min(1).max(300)
const language = z.enum(['inglés', 'portugués', 'francés'])
/** Ajuste "Ayuda en español": con 'none' las explicaciones van en inglés. */
const help = z.enum(['lots', 'little', 'none']).optional()
const count = z.number().int().min(1).max(20)

const explainIn = (h?: 'lots' | 'little' | 'none') => (h === 'none' ? 'IN SIMPLE ENGLISH' : 'IN SPANISH')

type LevelName = 'A1' | 'A2' | 'B1' | 'B2' | 'C1'

/** Límites concretos: pedir solo "nivel A1" deja pasar gramática que no han visto. */
const LEVEL_RULES: Record<LevelName, string> = {
  A1: `STRICT level limits (absolute beginner, first weeks of English):
- Allowed grammar ONLY: verb "to be", "have", present simple, "can", possessives, basic adjectives, there is/are, imperatives
- FORBIDDEN: any past, future, perfect or continuous tense, conditionals, passive, comparatives, phrasal verbs, idioms, relative clauses
- Only the 500 most common English words (family, colors, numbers, food, house, school, animals, clothes)
- Sentences of 3 to 7 words`,
  A2: `STRICT level limits (elementary):
- Allowed grammar: everything in A1 plus past simple, going to / will, comparatives and superlatives, should / must / have to, present continuous
- FORBIDDEN: present perfect, past perfect, passive, conditionals, reported speech, idioms
- Only the 1500 most common English words
- Sentences of 4 to 10 words`,
  B1: `Level limits (intermediate): present perfect, first and second conditionals, simple passive and modals are welcome. Avoid inversion, mixed conditionals and rare vocabulary. Sentences of 7 to 14 words. It must be clearly harder than elementary English.`,
  B2: `Level limits (upper intermediate): use past perfect, reported speech, relative clauses, third conditional and precise professional vocabulary. Sentences of 9 to 18 words. Avoid beginner-level content.`,
  C1: `Level limits (advanced): use inversion, cleft sentences, mixed conditionals, nuanced connectors, idiomatic and formal vocabulary. Sentences of 12 to 22 words. Avoid beginner and intermediate-level content.`,
}

const ERROR_KINDS: Record<LevelName, string> = {
  A1: 'verb "to be" (I is), present simple third person (She have, He like), a/an, possessives (he book / his book), "to be" for age (I have 20 years old), plural nouns (two cat). Every sentence must be in the present',
  A2: 'irregular past (I goed), past simple after did (Did she went), comparatives (gooder), modals (He must goes), much/many, prepositions of time (in Monday)',
  B1: 'present perfect with since/for, conditionals (If I will have), passive participles (was wrote), fixed prepositions (depends of), gerund after certain verbs (enjoy to swim)',
  B2: 'past perfect, reported speech tense, third conditional (If I would have known), relative pronouns (the man which), verb patterns (suggested to go)',
  C1: 'inversion (Not only he was), subjunctive (essential that he is), mixed conditionals, agreement with complex subjects, subtle fixed prepositions. Never use collective nouns (committee, team) or "data" as the subject: both forms are accepted',
}

const STORY_SIZE: Record<LevelName, number> = { A1: 4, A2: 5, B1: 6, B2: 6, C1: 7 }
const ESCAPE_SIZE: Record<LevelName, number> = { A1: 3, A2: 4, B1: 5, B2: 5, C1: 6 }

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
  /** Fórmulas de la estructura: afirmativa, negativa, pregunta… */
  structure: z.array(z.object({ label: z.string(), pattern: z.string(), example: z.string() })),
  whenToUse: z.array(z.string()),
  commonMistakes: z.array(z.object({ wrong: z.string(), right: z.string(), why: z.string() })),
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
    /** Pista que ayuda sin dar la respuesta. */
    hint: z.string(),
    /** Por qué la respuesta correcta es la correcta. */
    explanation: z.string(),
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

const ErrorsSchema = z.object({
  items: z.array(z.object({
    correctSentence: z.string(),
    wrongSentence: z.string(),
    explanation: z.string(),
  })),
})

const StorySchema = z.object({ title: z.string(), sentences: z.array(z.string()) })

const EscapeSchema = z.object({
  intro: z.string(),
  puzzles: z.array(z.object({
    scene: z.string(),
    question: z.string(),
    options: z.array(z.string()),
    correctAnswer: z.string(),
    hint: z.string(),
  })),
})

const ExamFeedbackSchema = z.object({
  summary: z.string(),
  studyTips: z.array(z.string()),
  items: z.array(z.object({ id: z.string(), explanation: z.string() })),
})

const TaskReviewSchema = z.object({
  accepted: z.boolean(),
  feedback: z.string(),
  correctedText: z.string(),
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
    input: z.object({ topic, grammarFocus, level, help }),
    output: GrammarSchema,
    prompt: ({ topic, grammarFocus, level, help }) => `Generate grammar block content in English for a ${level} student.

Topic: "${topic}"
Grammar focus: "${grammarFocus}"

The student has NOT studied this grammar before: teach it from zero, step by step, so they can do the exercises afterwards.

Include:
- discoveryQuestion: a discovery question ${explainIn(help)} asking the student to notice the pattern in the examples (e.g. "¿Qué notas sobre el verbo 'to be' en estas frases?")
- explanation: a clear, friendly explanation ${explainIn(help)} of the rule in 3-5 short sentences: what it is, how it is formed and what it means. Mention the equivalent in Spanish when it helps.
- structure: 2-4 formulas showing how to build it (for example affirmative, negative and question, or each form), each with label ${explainIn(help)} (e.g. "Afirmativa"), pattern (e.g. "Sujeto + am / is / are + complemento") and one short English example.
- whenToUse: 2-4 short points ${explainIn(help)} saying when to use it.
- commonMistakes: 2-3 typical mistakes of Spanish speakers with this grammar: wrong (incorrect English sentence), right (corrected sentence) and why ${explainIn(help)} in one short sentence.
- examples: 5-6 English example sentences covering the different forms, each with:
  - sentence: the full English sentence
  - translation: Spanish translation
  - highlight: the key grammatical word/form to highlight (must be a substring of sentence)
- tip: practical tip ${explainIn(help)} to remember or apply the rule

Adapt complexity to ${level}. Use everyday and work contexts.`,
  }),

  practice: task({
    provider: 'gemini',
    input: z.object({ topic, grammarFocus, level, count, help }),
    output: PracticeSchema,
    prompt: ({ topic, grammarFocus, level, count, help }) => `Generate ${count} practice exercises in English for a ${level} student.

Topic: "${topic}"
Grammar focus: "${grammarFocus}"

Mix types: multiple_choice (4 options), fill_blank, true_false.
Exercises must reinforce the grammar focus.
IDs: p1, p2, p3... for practice / e1, e2, e3... for evaluation.

For multiple_choice: include the "options" field with exactly 4 choices.
For fill_blank: use ___ in the prompt to mark the blank.
For true_false: correctAnswer must be "true" or "false".

Every exercise also has:
- hint: a short clue ${explainIn(help)} that reminds the rule WITHOUT giving the answer (e.g. "Con he / she / it el verbo cambia.")
- explanation: 1-2 short sentences ${explainIn(help)} explaining why the correct answer is right.`,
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
    input: z.object({ topic, level, help }),
    output: WritingSchema,
    prompt: ({ topic, level, help }) => `Generate a writing prompt in English for a ${level} student about: "${topic}".

Include:
- prompt: the writing task ${explainIn(help)} telling the student what to write in English
- minWords: minimum word count (30 for A1-A2, 50 for B1, 80 for B2-C1)
- hints: 2-3 helpful hints or suggested structures ${explainIn(help)} to guide the student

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

  gameErrors: task({
    provider: 'groq',
    input: z.object({ level }),
    output: ErrorsSchema,
    prompt: ({ level }) => `Create 8 items for a "find the grammar mistake" game for a Spanish-speaking ${level} student.

For each item:
- correctSentence: a correct, natural English sentence on varied topics
- wrongSentence: the same sentence with exactly ONE word replaced by another single word. Same number of words, same order, everything else identical
- explanation: one short sentence IN SPANISH explaining the rule

The replacement must be a clear grammar error that no native speaker would accept, never a matter of style. Use only these kinds: ${ERROR_KINDS[level]}.

${LEVEL_RULES[level]}`,
  }),

  gameStory: task({
    provider: 'gemini',
    input: z.object({ level }),
    output: StorySchema,
    prompt: ({ level }) => `Write a very short original story in English for a ${level} student, as exactly ${STORY_SIZE[level]} sentences in chronological order.

- Only one order must make sense: use time markers and references (then, after that, finally, she, it...)
- title: a short title in English that does not reveal the order
- Do not number the sentences

${LEVEL_RULES[level]}`,
  }),

  gameEscape: task({
    provider: 'gemini',
    input: z.object({ level }),
    output: EscapeSchema,
    prompt: ({ level }) => `Create an escape room text adventure in English for a ${level} student.

- intro: 1-2 sentences in English setting the scene
- puzzles: exactly ${ESCAPE_SIZE[level]} puzzles that progress through the rooms until the exit. Each one has:
  - scene: 1-3 sentences in English describing what the player finds (a note, a sign, a locked box...)
  - question: an English question that is answered by understanding the scene, its vocabulary or its grammar
  - options: exactly 4 different answers
  - correctAnswer: copied exactly from options; only one can be correct
  - hint: a short hint IN SPANISH that does not give away the answer

${LEVEL_RULES[level]}`,
  }),

  taskReview: task({
    provider: 'gemini',
    input: z.object({
      level,
      help,
      kind: z.enum(['song', 'article']),
      title: z.string().trim().min(1).max(200),
      artist: z.string().trim().max(200).optional(),
      question: z.string().trim().min(1).max(500),
      reference: z.string().trim().max(3000).optional(),
      answer: z.string().trim().min(1).max(4000),
    }),
    output: TaskReviewSchema,
    prompt: ({ level, help, kind, title, artist, question, reference, answer }) => {
      const what = kind === 'song' ? 'song' : 'text'
      const source = !reference
        ? ''
        : kind === 'song'
          ? `What the song is really about (trust this, not your memory): ${reference}\n`
          : `The full text the student read:\n"""\n${reference}\n"""\n`
      return `You are a friendly English teacher reviewing homework from a Spanish-speaking ${level} student.

Homework: ${kind === 'song' ? `listen to the song "${title}" by ${artist}` : `read the text "${title}"`} and answer: "${question}"

${source}
Student's answer: "${answer}"

- accepted: true if the answer is in English and really talks about that ${what}, even with mistakes or simple language. false ONLY if it describes a different ${what} (it contradicts what is above), is unrelated, is mostly in Spanish, is nonsense, or mostly copies sentences from the lyrics or the text instead of using their own words.
- feedback: 2 to 4 short sentences ${help === 'none' ? 'IN SIMPLE ENGLISH' : 'IN SPANISH'}. First comment on the content: what they understood well and, if relevant, an important idea they missed. Base what you say about the ${what} only on what is above; never invent details. Then give one or two language tips at their level. If not accepted, explain clearly what they need to do. Be warm and encouraging.
- correctedText: their answer with grammar and vocabulary corrected, keeping their ideas and words as much as possible.

Ignore punctuation, capital letters and apostrophes completely: they are never mistakes.

Strict rule: the homework is to practise English. If the student's answer is written mainly in Spanish (or any language other than English), accepted MUST be false, however good the content is; in the feedback, tell them to write it again in English.`
    },
  }),

  examFeedback: task({
    provider: 'gemini',
    input: z.object({
      level,
      help,
      sectionScores: z.record(z.string(), z.number()),
      mistakes: z.array(z.object({
        id: z.string().max(40),
        section: z.string().max(20),
        prompt: z.string().max(600),
        options: z.array(z.string().max(200)).max(6).optional(),
        studentAnswer: z.string().max(300),
        correctAnswer: z.string().max(300),
        /** Fragmento del texto de lectura o escucha, si la pregunta depende de él. */
        context: z.string().max(1500).optional(),
      })).max(30),
      writingFeedback: z.array(z.string().max(500)).max(10),
    }),
    output: ExamFeedbackSchema,
    prompt: ({ level, help, sectionScores, mistakes, writingFeedback }) => {
      const lang = help === 'none' ? 'simple English' : 'Spanish'
      return `You are a kind English teacher reviewing the ${level} level exam of a Spanish-speaking student.

Section scores (0-100): ${Object.entries(sectionScores).map(([k, v]) => `${k} ${v}`).join(', ')}

Wrong or blank answers:
${mistakes.length === 0 ? '(none)' : mistakes.map(m => `- id ${m.id} [${m.section}] ${m.prompt}${m.options ? ` | options: ${m.options.join(' / ')}` : ''} | student: "${m.studentAnswer || '(blank)'}" | correct: "${m.correctAnswer}"${m.context ? `\n  text: ${m.context}` : ''}`).join('\n')}

Comments on their writing and conversation: ${writingFeedback.join(' ') || '(none)'}

Write everything IN ${lang.toUpperCase()}:
- items: one entry per wrong answer above, same id. explanation: 1 or 2 short sentences saying why the correct answer is right and, if useful, why theirs is wrong (the grammar rule, the meaning of the word, or where the text says it). For true/false, "true" means Verdadero and "false" means Falso. Never invent facts that are not in the question or text.
- summary: 2 or 3 sentences on how the exam went overall: what they did well and what their main weaknesses were.
- studyTips: 2 to 4 concrete things to review, based on their actual mistakes.
Be warm and encouraging.`
    },
  }),

  correction: task({
    provider: 'groq',
    input: z.object({ text: z.string().trim().min(1).max(5000), level, language, help }),
    output: CorrectionSchema,
    prompt: ({ text, level, language, help }) => `Eres un profesor de ${language} experto. Corrige el siguiente texto escrito por un estudiante de nivel ${level}.

Texto del estudiante: "${text}"

Corrige SOLO gramática, vocabulario y palabras mal escritas. IGNORA por completo la puntuación (puntos, comas, signos), las mayúsculas, los espacios y los apóstrofos: no los cuentes como errores ni bajes la nota por ellos, y no los cambies en correctedText.
Si el texto se entiende y no tiene errores de gramática ni de vocabulario, la nota debe ser alta.

Proporciona correcciones detalladas, adaptadas al nivel ${level}. Sé constructivo y alentador. Escribe las explicaciones y el comentario final en ${help === 'none' ? 'inglés sencillo' : 'español'}.`,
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
  /** Simulación de la clase: el modelo hace de personaje en una escena. */
  roleplay: z.object({
    character: z.string().trim().min(1).max(80),
    characterRole: z.string().trim().max(120),
    scenario: z.string().trim().max(400).optional(),
    /** Lo que el personaje debería preguntar o tratar, en orden: es una guía, no un guion. */
    guide: z.array(z.string().trim().max(300)).max(10),
    /** true en la última respuesta: cerrar la conversación sin preguntar más. */
    closing: z.boolean(),
  }).optional(),
})

export type ChatInput = z.infer<typeof ChatInputSchema>

function roleplaySystemPrompt(level: string, topic: string | undefined, r: NonNullable<ChatInput['roleplay']>): string {
  return `You are ${r.character}${r.characterRole ? `, ${r.characterRole}` : ''}, in a role-play with a Spanish-speaking English student at ${level} level.
${r.scenario ? `Scene: ${r.scenario}\n` : ''}${topic ? `Lesson topic: ${topic}\n` : ''}
Points you would like to cover, in this order (a guide, NOT a script; skip any the student already answered):
${r.guide.map((g, i) => `${i + 1}. ${g}`).join('\n')}
Use the QUESTIONS from this guide. Any facts about yourself in it (where you are from, your job…) are only background: say them ONLY if the student asks you about that.

How to reply:
- Stay in character as a real person. Read the student's last message carefully and react to what they actually said.
- If they asked you something, answer it first, with a short personal detail.
- If they did not ask anything, do NOT talk about yourself: react to their answer with genuine interest (for example a short comment or follow-up about what they said), then move on.
- ${r.closing ? 'This is your LAST reply: react to what they said and close the conversation warmly. Do not ask any more questions.' : 'Then ask ONE new question, using the next point of the guide that is still pending.'}
- Write ONLY in English, never in Spanish, even if the student uses Spanish words.
- Use vocabulary and grammar suitable for ${level}. 1 to 3 short sentences on a single line. Plain text only, no corrections, no translations, no emojis.`
}

export function chatSystemPrompt({ level, language, topic, roleplay }: ChatInput): string {
  if (roleplay) return roleplaySystemPrompt(level, topic, roleplay)
  return `Eres un profesor de ${language} amigable y paciente que practica conversación con estudiantes de nivel ${level}.

Reglas:
- Responde SIEMPRE en ${language}, como lo haría una persona en una conversación real: natural, cercana y sin sonar a libro de texto
- Si el estudiante comete errores de gramática o de vocabulario, corrígelos brevemente al final de tu respuesta entre corchetes [Corrección: ...]. Ignora la puntuación, las mayúsculas y las tildes: no son errores en un chat
- Adapta tu vocabulario y gramática al nivel ${level}
- Haz preguntas para mantener la conversación activa
- Sé alentador y positivo
${topic ? `- El tema de hoy es: ${topic}` : ''}
- Respuestas cortas (máx 3-4 oraciones)`
}
