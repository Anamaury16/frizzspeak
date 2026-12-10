import type { Module, Day, Block, Quiz } from '../../types'

// ─── A1 Module ───────────────────────────────────────────────────────────────

const quizDay1: Quiz = {
  id: 'quiz-a1-d1',
  dayId: 'day-a1-1',
  passingScore: 70,
  timeLimit: 300,
  questions: [
    {
      id: 'q-a1d1-1',
      type: 'multiple_choice',
      prompt: 'How do you greet someone in the morning?',
      options: ['Good morning', 'Good night', 'Goodbye', 'See you'],
      correctAnswer: 'Good morning',
      explanation: '"Good morning" is used until around noon.',
    },
    {
      id: 'q-a1d1-2',
      type: 'fill_blank',
      prompt: 'Complete: "My ___ is María. Nice to meet you."',
      correctAnswer: 'name',
      explanation: '"My name is…" is the standard way to introduce yourself.',
    },
    {
      id: 'q-a1d1-3',
      type: 'true_false',
      prompt: '"How are you?" is a greeting question.',
      correctAnswer: 'true',
      explanation: '"How are you?" asks about someone\'s wellbeing as a greeting.',
    },
  ],
}

const quizDay2: Quiz = {
  id: 'quiz-a1-d2',
  dayId: 'day-a1-2',
  passingScore: 70,
  timeLimit: 300,
  questions: [
    {
      id: 'q-a1d2-1',
      type: 'multiple_choice',
      prompt: 'Which sentence is correct?',
      options: ['I have 25 years.', 'I am 25 years old.', 'I have 25 years old.', 'I am 25 years.'],
      correctAnswer: 'I am 25 years old.',
      explanation: 'In English we say "I am [age] years old", not "I have [age] years".',
    },
    {
      id: 'q-a1d2-2',
      type: 'fill_blank',
      prompt: 'Complete: "I ___ from Colombia."',
      correctAnswer: 'am',
      explanation: '"I am from…" is the correct structure to say your nationality.',
    },
    {
      id: 'q-a1d2-3',
      type: 'multiple_choice',
      prompt: 'How do you say your phone number in English?',
      options: ['one-two-three', 'one two three', 'onettwothree', 'number one two three'],
      correctAnswer: 'one two three',
      explanation: 'Phone numbers are said digit by digit with short pauses.',
    },
  ],
}

const quizDay3: Quiz = {
  id: 'quiz-a1-d3',
  dayId: 'day-a1-3',
  passingScore: 70,
  timeLimit: 300,
  questions: [
    {
      id: 'q-a1d3-1',
      type: 'multiple_choice',
      prompt: 'My mother\'s sister is my ___.',
      options: ['aunt', 'cousin', 'niece', 'grandmother'],
      correctAnswer: 'aunt',
      explanation: 'Your mother\'s or father\'s sister is your aunt.',
    },
    {
      id: 'q-a1d3-2',
      type: 'fill_blank',
      prompt: 'Complete: "___ brother is a doctor." (using "my")',
      correctAnswer: 'My',
      explanation: '"My" is the first-person possessive adjective.',
    },
    {
      id: 'q-a1d3-3',
      type: 'true_false',
      prompt: '"Her" can be used for both subject and possessive.',
      correctAnswer: 'true',
      explanation: '"Her" works as object ("I called her") and possessive ("her book").',
    },
  ],
}

const quizDay4: Quiz = {
  id: 'quiz-a1-d4',
  dayId: 'day-a1-4',
  passingScore: 70,
  timeLimit: 300,
  questions: [
    {
      id: 'q-a1d4-1',
      type: 'multiple_choice',
      prompt: 'What time do you wake up? — ___ 6 o\'clock.',
      options: ['I wake up at', 'I wake up in', 'I wake up on', 'I wakes up at'],
      correctAnswer: 'I wake up at',
      explanation: 'We use "at" with specific times.',
    },
    {
      id: 'q-a1d4-2',
      type: 'fill_blank',
      prompt: 'Complete: "She ___ breakfast at 7am." (have)',
      correctAnswer: 'has',
      explanation: 'Third-person singular: "have" → "has".',
    },
    {
      id: 'q-a1d4-3',
      type: 'ordering',
      prompt: 'Order the words: [usually / I / at / 8pm / have / dinner]',
      correctAnswer: 'I usually have dinner at 8pm',
      explanation: 'Frequency adverbs (usually) go before the main verb.',
    },
  ],
}

const quizDay5: Quiz = {
  id: 'quiz-a1-d5',
  dayId: 'day-a1-5',
  passingScore: 70,
  timeLimit: 300,
  questions: [
    {
      id: 'q-a1d5-1',
      type: 'multiple_choice',
      prompt: 'She has ___ hair and ___ eyes.',
      options: ['long brown / blue', 'long and brown / blue and', 'the long brown / the blue', 'longing brown / bluing'],
      correctAnswer: 'long brown / blue',
      explanation: 'Adjectives come before nouns and do not use articles here.',
    },
    {
      id: 'q-a1d5-2',
      type: 'error_correction',
      prompt: 'Find the error: "He is very talls and friendly."',
      correctAnswer: 'He is very tall and friendly.',
      explanation: 'Adjectives do not take an -s plural ending in English.',
    },
    {
      id: 'q-a1d5-3',
      type: 'fill_blank',
      prompt: 'Complete: "I am ___, but also a bit shy." (outgoing)',
      correctAnswer: 'outgoing',
      explanation: '"Outgoing" means sociable and confident.',
    },
  ],
}

const quizDay6: Quiz = {
  id: 'quiz-a1-d6',
  dayId: 'day-a1-6',
  passingScore: 80,
  timeLimit: 600,
  questions: [
    {
      id: 'q-a1d6-1',
      type: 'multiple_choice',
      prompt: 'Which is the correct introduction?',
      options: [
        'Hi, I\'m María. I am from Colombia. I have 28 years old.',
        'Hi, I\'m María. I am from Colombia. I am 28 years old.',
        'Hi, my name María. I from Colombia. I am 28.',
        'Hi, I am María. I be from Colombia. I have 28.',
      ],
      correctAnswer: 'Hi, I\'m María. I am from Colombia. I am 28 years old.',
      explanation: 'Use "I am [age] years old" — never "I have [age] years".',
    },
    {
      id: 'q-a1d6-2',
      type: 'fill_blank',
      prompt: 'Complete: "Every morning I ___ up at 6am and ___ breakfast." (get / have)',
      correctAnswer: 'get / have',
      explanation: '"Get up" and "have breakfast" are common daily routine collocations.',
    },
    {
      id: 'q-a1d6-3',
      type: 'matching',
      prompt: 'Match: [1. uncle  2. nephew  3. aunt] → [a. your sister\'s son  b. your father\'s brother  c. your mother\'s sister]',
      correctAnswer: '1-b, 2-a, 3-c',
      explanation: 'Key family vocabulary for A1.',
    },
  ],
}

// ─── Day blocks (lightweight) ────────────────────────────────────────────────

function makeBlocks(dayId: string, titles: { type: string; title: string; minutes: number }[]): Block[] {
  return titles.map((b, i) => ({
    id: `blk-${dayId}-${i + 1}`,
    dayId,
    order: i + 1,
    type: b.type as Block['type'],
    title: b.title,
    estimatedMinutes: b.minutes,
    content: { type: b.type } as Block['content'],
  }))
}

// ─── Days ────────────────────────────────────────────────────────────────────

const day1: Day = {
  id: 'day-a1-1',
  moduleId: 'mod-a1',
  dayNumber: 1,
  title: 'Saludos y presentaciones',
  topic: 'Greetings and introductions',
  objectives: [
    'Puedo saludar y despedirme en inglés.',
    'Puedo presentarme diciendo mi nombre, origen y profesión.',
    'Puedo responder a "How are you?" con naturalidad.',
  ],
  grammarFocus: 'Verb "to be" (am/is/are) — affirmative and questions',
  isReviewDay: false,
  taskId: 'task-1',
  blocks: makeBlocks('day-a1-1', [
    { type: 'commitment_review', title: 'Revisión del compromiso anterior', minutes: 5 },
    { type: 'flashcard_review', title: 'Repaso rápido de flashcards', minutes: 5 },
    { type: 'input', title: 'Diálogo: Meeting for the first time', minutes: 10 },
    { type: 'vocabulary', title: 'Palabras clave: saludos esenciales', minutes: 10 },
    { type: 'grammar', title: 'Gramática: Verb "to be"', minutes: 15 },
    { type: 'practice', title: 'Práctica: Completa los saludos', minutes: 10 },
    { type: 'simulation', title: 'Simulación: Conocer a alguien nuevo', minutes: 15 },
    { type: 'writing', title: 'Escritura: Tu presentación personal', minutes: 10 },
    { type: 'evaluation', title: 'Evaluación del día', minutes: 10 },
  ]),
  quiz: quizDay1,
}

const day2: Day = {
  id: 'day-a1-2',
  moduleId: 'mod-a1',
  dayNumber: 2,
  title: 'Información personal',
  topic: 'Numbers, age, nationality',
  objectives: [
    'Puedo decir y preguntar la edad en inglés.',
    'Puedo dar mi número de teléfono y correo electrónico.',
    'Puedo preguntar y responder sobre el país de origen.',
  ],
  grammarFocus: 'Simple present with "to be" — questions and short answers',
  isReviewDay: false,
  taskId: 'task-2',
  blocks: makeBlocks('day-a1-2', [
    { type: 'commitment_review', title: 'Revisión del compromiso anterior', minutes: 5 },
    { type: 'flashcard_review', title: 'Repaso rápido de flashcards', minutes: 5 },
    { type: 'input', title: 'Diálogo: Filling out a form', minutes: 10 },
    { type: 'vocabulary', title: 'Palabras clave: números y datos personales', minutes: 10 },
    { type: 'grammar', title: 'Gramática: Preguntas con "to be"', minutes: 15 },
    { type: 'practice', title: 'Práctica: Números 1–100', minutes: 10 },
    { type: 'simulation', title: 'Simulación: Registration at a conference', minutes: 15 },
    { type: 'writing', title: 'Escritura: Tu perfil personal', minutes: 10 },
    { type: 'evaluation', title: 'Evaluación del día', minutes: 10 },
  ]),
  quiz: quizDay2,
}

const day3: Day = {
  id: 'day-a1-3',
  moduleId: 'mod-a1',
  dayNumber: 3,
  title: 'La familia',
  topic: 'Family members and possessives',
  objectives: [
    'Puedo hablar sobre mi familia en inglés.',
    'Puedo usar los posesivos correctamente (my, your, his, her…).',
    'Puedo describir a mis familiares con adjetivos básicos.',
  ],
  grammarFocus: "Possessive adjectives and 's (apostrophe s)",
  isReviewDay: false,
  taskId: 'task-3',
  blocks: makeBlocks('day-a1-3', [
    { type: 'commitment_review', title: 'Revisión del compromiso anterior', minutes: 5 },
    { type: 'flashcard_review', title: 'Repaso rápido de flashcards', minutes: 5 },
    { type: 'input', title: 'Lectura: Meet the García family', minutes: 10 },
    { type: 'vocabulary', title: 'Vocabulario: Miembros de la familia', minutes: 10 },
    { type: 'grammar', title: 'Gramática: Posesivos', minutes: 15 },
    { type: 'practice', title: 'Práctica: Árbol genealógico', minutes: 10 },
    { type: 'simulation', title: 'Simulación: Talking about your family', minutes: 15 },
    { type: 'writing', title: 'Escritura: Describe tu familia', minutes: 10 },
    { type: 'evaluation', title: 'Evaluación del día', minutes: 10 },
  ]),
  quiz: quizDay3,
}

const day4: Day = {
  id: 'day-a1-4',
  moduleId: 'mod-a1',
  dayNumber: 4,
  title: 'La rutina diaria',
  topic: 'Daily routine, time expressions, present simple',
  objectives: [
    'Puedo describir mi rutina diaria en inglés.',
    'Puedo decir la hora y usar expresiones de tiempo.',
    'Puedo usar el presente simple con verbos de rutina.',
  ],
  grammarFocus: 'Simple present — third person -s, frequency adverbs',
  isReviewDay: false,
  taskId: 'task-4',
  blocks: makeBlocks('day-a1-4', [
    { type: 'commitment_review', title: 'Revisión del compromiso anterior', minutes: 5 },
    { type: 'flashcard_review', title: 'Repaso rápido de flashcards', minutes: 5 },
    { type: 'input', title: 'Lectura: A typical day at work', minutes: 10 },
    { type: 'vocabulary', title: 'Vocabulario: Verbos de rutina diaria', minutes: 10 },
    { type: 'phrasal_verbs', title: 'Phrasal verbs: get up, wake up, turn off', minutes: 10 },
    { type: 'grammar', title: 'Gramática: Presente simple 3ª persona', minutes: 15 },
    { type: 'practice', title: 'Práctica: Mi horario diario', minutes: 10 },
    { type: 'simulation', title: 'Simulación: Small talk about your day', minutes: 15 },
    { type: 'evaluation', title: 'Evaluación del día', minutes: 10 },
  ]),
  quiz: quizDay4,
}

const day5: Day = {
  id: 'day-a1-5',
  moduleId: 'mod-a1',
  dayNumber: 5,
  title: 'Descripción personal',
  topic: 'Appearance and personality adjectives',
  objectives: [
    'Puedo describir el aspecto físico de una persona.',
    'Puedo hablar sobre la personalidad usando adjetivos.',
    'Puedo usar "have" y "be" correctamente para descripciones.',
  ],
  grammarFocus: 'Adjective order and "have" vs "be" for descriptions',
  isReviewDay: false,
  taskId: 'task-5',
  blocks: makeBlocks('day-a1-5', [
    { type: 'commitment_review', title: 'Revisión del compromiso anterior', minutes: 5 },
    { type: 'flashcard_review', title: 'Repaso rápido de flashcards', minutes: 5 },
    { type: 'input', title: 'Lectura: Describe your ideal colleague', minutes: 10 },
    { type: 'vocabulary', title: 'Vocabulario: Adjetivos de apariencia y personalidad', minutes: 10 },
    { type: 'grammar', title: 'Gramática: "have" vs "be" en descripciones', minutes: 15 },
    { type: 'practice', title: 'Práctica: Describe a famous person', minutes: 10 },
    { type: 'simulation', title: 'Simulación: Blind date introduction', minutes: 15 },
    { type: 'writing', title: 'Escritura: Describe a tu mejor amigo/a', minutes: 10 },
    { type: 'evaluation', title: 'Evaluación del día', minutes: 10 },
  ]),
  quiz: quizDay5,
}

const day6: Day = {
  id: 'day-a1-6',
  moduleId: 'mod-a1',
  dayNumber: 6,
  title: 'Repaso y simulacro',
  topic: 'Review of A1 content and full simulation',
  objectives: [
    'Puedo aplicar todo el vocabulario de A1 en una conversación.',
    'Puedo presentarme, hablar de mi familia y describir mi rutina.',
    'Puedo demostrar que estoy listo/a para el examen final de A1.',
  ],
  grammarFocus: 'Repaso integral: verb "to be", simple present, possessives, adjectives',
  isReviewDay: true,
  blocks: makeBlocks('day-a1-6', [
    { type: 'flashcard_review', title: 'Repaso de todas las flashcards de A1', minutes: 15 },
    { type: 'input', title: 'Lectura final: Meet someone at a networking event', minutes: 10 },
    { type: 'practice', title: 'Práctica: Ejercicios de repaso A1', minutes: 20 },
    { type: 'simulation', title: 'Simulación final: Networking event completo', minutes: 20 },
    { type: 'evaluation', title: 'Simulacro de examen A1', minutes: 30 },
  ]),
  quiz: quizDay6,
}

// ─── A2 Module (partial) ─────────────────────────────────────────────────────

const dayA2_1: Day = {
  id: 'day-a2-1',
  moduleId: 'mod-a2',
  dayNumber: 1,
  title: 'Experiencias pasadas',
  topic: 'Past simple — regular and irregular verbs',
  objectives: [
    'Puedo hablar sobre eventos en el pasado.',
    'Puedo usar los verbos irregulares más comunes.',
    'Puedo contar una anécdota breve en inglés.',
  ],
  grammarFocus: 'Simple past — affirmative, negative and questions',
  isReviewDay: false,
  blocks: makeBlocks('day-a2-1', [
    { type: 'commitment_review', title: 'Revisión del compromiso anterior', minutes: 5 },
    { type: 'input', title: 'Lectura: My first job interview', minutes: 10 },
    { type: 'vocabulary', title: 'Vocabulario: Verbos irregulares esenciales', minutes: 15 },
    { type: 'grammar', title: 'Gramática: Pasado simple', minutes: 20 },
    { type: 'practice', title: 'Práctica: ¿Qué hiciste ayer?', minutes: 10 },
    { type: 'simulation', title: 'Simulación: Telling a story', minutes: 15 },
    { type: 'evaluation', title: 'Evaluación del día', minutes: 10 },
  ]),
  quiz: {
    id: 'quiz-a2-d1',
    dayId: 'day-a2-1',
    passingScore: 70,
    timeLimit: 300,
    questions: [
      {
        id: 'q-a2d1-1',
        type: 'multiple_choice',
        prompt: 'Yesterday, she ___ to the office early.',
        options: ['go', 'goes', 'went', 'goed'],
        correctAnswer: 'went',
        explanation: '"Go" is irregular: go → went in the past simple.',
      },
      {
        id: 'q-a2d1-2',
        type: 'fill_blank',
        prompt: 'Complete: "I ___ a presentation last Monday." (give)',
        correctAnswer: 'gave',
        explanation: '"Give" is irregular: give → gave.',
      },
      {
        id: 'q-a2d1-3',
        type: 'error_correction',
        prompt: 'Find the error: "Did she went to the meeting?"',
        correctAnswer: 'Did she go to the meeting?',
        explanation: 'After "did", use the base form of the verb.',
      },
    ],
  },
}

const dayA2_2: Day = {
  id: 'day-a2-2',
  moduleId: 'mod-a2',
  dayNumber: 2,
  title: 'Planes y futuro',
  topic: 'Going to + future simple for plans',
  objectives: [
    'Puedo hablar sobre planes futuros usando "going to".',
    'Puedo usar "will" para predicciones y decisiones espontáneas.',
    'Puedo preguntar y responder sobre el futuro.',
  ],
  grammarFocus: '"Going to" vs "will" — uses and differences',
  isReviewDay: false,
  blocks: makeBlocks('day-a2-2', [
    { type: 'commitment_review', title: 'Revisión del compromiso anterior', minutes: 5 },
    { type: 'input', title: 'Diálogo: Planning a business trip', minutes: 10 },
    { type: 'vocabulary', title: 'Vocabulario: Future time expressions', minutes: 10 },
    { type: 'grammar', title: 'Gramática: "going to" vs "will"', minutes: 20 },
    { type: 'practice', title: 'Práctica: Tus planes para la próxima semana', minutes: 10 },
    { type: 'simulation', title: 'Simulación: Planning a team lunch', minutes: 15 },
    { type: 'evaluation', title: 'Evaluación del día', minutes: 10 },
  ]),
  quiz: {
    id: 'quiz-a2-d2',
    dayId: 'day-a2-2',
    passingScore: 70,
    timeLimit: 300,
    questions: [
      {
        id: 'q-a2d2-1',
        type: 'multiple_choice',
        prompt: 'Look at those clouds! It ___ rain.',
        options: ['will', 'is going to', 'goes to', 'shall'],
        correctAnswer: 'is going to',
        explanation: '"Going to" is used for predictions based on present evidence.',
      },
      {
        id: 'q-a2d2-2',
        type: 'fill_blank',
        prompt: 'Complete: "I ___ call you back in five minutes." (spontaneous decision)',
        correctAnswer: "will",
        explanation: '"Will" is used for spontaneous decisions made at the moment of speaking.',
      },
      {
        id: 'q-a2d2-3',
        type: 'true_false',
        prompt: '"I\'m going to visit my parents next weekend" describes a planned decision.',
        correctAnswer: 'true',
        explanation: '"Going to" expresses pre-planned intentions.',
      },
    ],
  },
}

// ─── A2 Days 3-6 ────────────────────────────────────────────────────────────

const dayA2_3: Day = {
  id: 'day-a2-3',
  moduleId: 'mod-a2',
  dayNumber: 3,
  title: 'Comparando cosas',
  topic: 'Comparatives and superlatives',
  objectives: [
    'Puedo comparar personas, lugares y objetos en inglés.',
    'Puedo usar comparativos y superlativos correctamente.',
    'Puedo expresar opiniones usando "I think… is better than…".',
  ],
  grammarFocus: 'Comparative (-er/more) and superlative (-est/most) adjectives',
  isReviewDay: false,
  blocks: makeBlocks('day-a2-3', [
    { type: 'commitment_review', title: 'Revisión del compromiso anterior', minutes: 5 },
    { type: 'input', title: 'Lectura: Which city is the best for your career?', minutes: 10 },
    { type: 'vocabulary', title: 'Vocabulario: Adjetivos para comparar', minutes: 10 },
    { type: 'grammar', title: 'Gramática: Comparativos y superlativos', minutes: 20 },
    { type: 'practice', title: 'Práctica: Compara dos trabajos', minutes: 10 },
    { type: 'simulation', title: 'Simulación: Choosing the best option', minutes: 15 },
    { type: 'evaluation', title: 'Evaluación del día', minutes: 10 },
  ]),
  quiz: {
    id: 'quiz-a2-d3',
    dayId: 'day-a2-3',
    passingScore: 70,
    timeLimit: 300,
    questions: [
      {
        id: 'q-a2d3-1',
        type: 'multiple_choice',
        prompt: 'London is ___ than my city.',
        options: ['more big', 'bigger', 'biggest', 'more bigger'],
        correctAnswer: 'bigger',
        explanation: 'One-syllable adjectives use -er for the comparative: big → bigger.',
      },
      {
        id: 'q-a2d3-2',
        type: 'fill_blank',
        prompt: 'Complete: "This is ___ interesting project I have ever worked on." (superlative)',
        correctAnswer: 'the most',
        explanation: 'Multi-syllable adjectives use "the most" for the superlative.',
      },
      {
        id: 'q-a2d3-3',
        type: 'error_correction',
        prompt: 'Find the error: "She is more taller than her sister."',
        correctAnswer: 'She is taller than her sister.',
        explanation: 'Never use "more" with -er comparatives — it\'s redundant.',
      },
    ],
  },
}

const dayA2_4: Day = {
  id: 'day-a2-4',
  moduleId: 'mod-a2',
  dayNumber: 4,
  title: 'Salud y bienestar',
  topic: 'Health, body, and wellbeing at work',
  objectives: [
    'Puedo hablar sobre síntomas y problemas de salud en inglés.',
    'Puedo pedir y dar consejos sobre salud.',
    'Puedo hablar de hábitos de bienestar en el trabajo.',
  ],
  grammarFocus: 'Modal verbs: should, must, have to — for advice and obligation',
  isReviewDay: false,
  blocks: makeBlocks('day-a2-4', [
    { type: 'commitment_review', title: 'Revisión del compromiso anterior', minutes: 5 },
    { type: 'input', title: 'Lectura: Staying healthy while working from home', minutes: 10 },
    { type: 'vocabulary', title: 'Vocabulario: El cuerpo y los síntomas', minutes: 15 },
    { type: 'grammar', title: 'Gramática: Should/must/have to', minutes: 15 },
    { type: 'simulation', title: 'Simulación: Calling in sick to work', minutes: 15 },
    { type: 'evaluation', title: 'Evaluación del día', minutes: 10 },
  ]),
  quiz: {
    id: 'quiz-a2-d4',
    dayId: 'day-a2-4',
    passingScore: 70,
    timeLimit: 300,
    questions: [
      {
        id: 'q-a2d4-1',
        type: 'multiple_choice',
        prompt: 'You look tired. You ___ take a break.',
        options: ['must', 'should', 'have to', 'will'],
        correctAnswer: 'should',
        explanation: '"Should" gives friendly advice. "Must" and "have to" express stronger obligation.',
      },
      {
        id: 'q-a2d4-2',
        type: 'fill_blank',
        prompt: 'Complete: "I have a ___ and a sore throat." (fever)',
        correctAnswer: 'fever',
        explanation: '"Fever" is the word for high body temperature in English.',
      },
      {
        id: 'q-a2d4-3',
        type: 'true_false',
        prompt: '"I\'m not feeling well" is a polite way to say you are sick.',
        correctAnswer: 'true',
        explanation: '"Not feeling well" is the standard polite expression for being unwell.',
      },
    ],
  },
}

const dayA2_5: Day = {
  id: 'day-a2-5',
  moduleId: 'mod-a2',
  dayNumber: 5,
  title: 'En la entrevista',
  topic: 'Job interviews — common questions and answers',
  objectives: [
    'Puedo responder preguntas básicas de una entrevista en inglés.',
    'Puedo hablar de mi experiencia laboral usando el pasado simple.',
    'Puedo expresar mis fortalezas y metas profesionales.',
  ],
  grammarFocus: 'Past simple + present simple to describe experience and current role',
  isReviewDay: false,
  blocks: makeBlocks('day-a2-5', [
    { type: 'commitment_review', title: 'Revisión del compromiso anterior', minutes: 5 },
    { type: 'input', title: 'Diálogo: A job interview at a tech company', minutes: 10 },
    { type: 'vocabulary', title: 'Vocabulario: Palabras de entrevista laboral', minutes: 10 },
    { type: 'phrasal_verbs', title: 'Phrasal verbs: apply for, work on, report to', minutes: 10 },
    { type: 'grammar', title: 'Gramática: Hablando de experiencia', minutes: 15 },
    { type: 'simulation', title: 'Simulación: Mock job interview', minutes: 20 },
    { type: 'evaluation', title: 'Evaluación del día', minutes: 10 },
  ]),
  quiz: {
    id: 'quiz-a2-d5',
    dayId: 'day-a2-5',
    passingScore: 70,
    timeLimit: 300,
    questions: [
      {
        id: 'q-a2d5-1',
        type: 'multiple_choice',
        prompt: 'Interviewer: "Tell me about yourself." Best answer:',
        options: [
          'I am a person.',
          'I am Ana. I worked as a designer for 3 years and I love creating user interfaces.',
          'I have 28 years and I live in Bogotá.',
          'My name is Ana and I am here for the job.',
        ],
        correctAnswer: 'I am Ana. I worked as a designer for 3 years and I love creating user interfaces.',
        explanation: 'A strong answer includes your name, relevant experience, and a key strength.',
      },
      {
        id: 'q-a2d5-2',
        type: 'fill_blank',
        prompt: 'Complete: "I ___ for this position because I am passionate about design." (apply)',
        correctAnswer: 'am applying',
        explanation: '"I am applying for" is the correct present continuous for describing a current action.',
      },
      {
        id: 'q-a2d5-3',
        type: 'error_correction',
        prompt: 'Find the error: "My greatest strength is that I work hardly."',
        correctAnswer: 'My greatest strength is that I work hard.',
        explanation: '"Hard" is both an adjective and an adverb in this context — "hardly" means "almost not".',
      },
    ],
  },
}

const dayA2_6: Day = {
  id: 'day-a2-6',
  moduleId: 'mod-a2',
  dayNumber: 6,
  title: 'Repaso y simulacro A2',
  topic: 'Full A2 review — past, future, comparatives, work',
  objectives: [
    'Puedo aplicar todo el vocabulario y gramática de A2.',
    'Puedo sostener una conversación laboral básica en inglés.',
    'Puedo demostrar que estoy listo/a para el examen final de A2.',
  ],
  grammarFocus: 'Repaso integral: pasado simple, "going to/will", comparativos, modales',
  isReviewDay: true,
  blocks: makeBlocks('day-a2-6', [
    { type: 'flashcard_review', title: 'Repaso de todas las flashcards de A2', minutes: 15 },
    { type: 'practice', title: 'Práctica: Ejercicios mixtos A2', minutes: 20 },
    { type: 'simulation', title: 'Simulación final: Job interview + follow-up email', minutes: 25 },
    { type: 'evaluation', title: 'Simulacro de examen A2', minutes: 30 },
  ]),
  quiz: {
    id: 'quiz-a2-d6',
    dayId: 'day-a2-6',
    passingScore: 80,
    timeLimit: 600,
    questions: [
      {
        id: 'q-a2d6-1',
        type: 'multiple_choice',
        prompt: 'Which sentence uses "going to" correctly?',
        options: [
          'I going to start the project tomorrow.',
          'I am going to start the project tomorrow.',
          'I will going to start the project.',
          'I go to start the project tomorrow.',
        ],
        correctAnswer: 'I am going to start the project tomorrow.',
        explanation: '"Going to" needs the verb "to be": am/is/are + going to + base verb.',
      },
      {
        id: 'q-a2d6-2',
        type: 'fill_blank',
        prompt: 'Complete: "Last year I ___ a course in project management." (take)',
        correctAnswer: 'took',
        explanation: '"Take" is irregular: take → took in the past simple.',
      },
      {
        id: 'q-a2d6-3',
        type: 'ordering',
        prompt: 'Order: [the / is / This / challenging / most / project / ever / I\'ve worked on]',
        correctAnswer: "This is the most challenging project I've ever worked on.",
        explanation: 'Superlative: "the most + adjective" for multi-syllable adjectives.',
      },
    ],
  },
}

// ─── B2 Days ──────────────────────────────────────────────────────────────────

const dayB2_1: Day = {
  id: 'day-b2-1',
  moduleId: 'mod-b2',
  dayNumber: 1,
  title: 'Escritura académica y profesional',
  topic: 'Academic and professional writing — structure and tone',
  objectives: [
    'Puedo escribir textos formales con estructura clara en inglés.',
    'Puedo usar conectores académicos para cohesión.',
    'Puedo adaptar el registro al contexto profesional o académico.',
  ],
  grammarFocus: 'Complex sentences with subordinating conjunctions: although, whereas, despite',
  isReviewDay: false,
  blocks: makeBlocks('day-b2-1', [
    { type: 'commitment_review', title: 'Revisión del compromiso anterior', minutes: 5 },
    { type: 'input', title: 'Lectura: Analyzing a well-structured business report', minutes: 15 },
    { type: 'vocabulary', title: 'Vocabulario: Academic and formal connectors', minutes: 10 },
    { type: 'grammar', title: 'Gramática: Concessive clauses', minutes: 15 },
    { type: 'writing', title: 'Escritura: Redacta un informe ejecutivo breve', minutes: 25 },
    { type: 'evaluation', title: 'Evaluación del día', minutes: 10 },
  ]),
  quiz: {
    id: 'quiz-b2-d1',
    dayId: 'day-b2-1',
    passingScore: 75,
    timeLimit: 300,
    questions: [
      {
        id: 'q-b2d1-1',
        type: 'multiple_choice',
        prompt: 'Choose the best connector: "___ the budget was limited, the project exceeded expectations."',
        options: ['Because', 'Although', 'Therefore', 'However'],
        correctAnswer: 'Although',
        explanation: '"Although" introduces a contrast — a surprising result despite a difficulty.',
      },
      {
        id: 'q-b2d1-2',
        type: 'fill_blank',
        prompt: 'Complete: "The findings suggest that remote work increases productivity; ___, it poses communication challenges."',
        correctAnswer: 'however',
        explanation: '"However" links two contrasting ideas in formal writing.',
      },
      {
        id: 'q-b2d1-3',
        type: 'error_correction',
        prompt: 'Find the error: "Despite of the difficulties, the team succeeded."',
        correctAnswer: 'Despite the difficulties, the team succeeded.',
        explanation: '"Despite" is not followed by "of" — unlike "in spite of".',
      },
    ],
  },
}

const dayB2_2: Day = {
  id: 'day-b2-2',
  moduleId: 'mod-b2',
  dayNumber: 2,
  title: 'Argumentación y debate',
  topic: 'Building arguments, expressing views, and debating',
  objectives: [
    'Puedo construir un argumento sólido en inglés.',
    'Puedo contraargumentar con tacto y lógica.',
    'Puedo usar el lenguaje de debate con fluidez.',
  ],
  grammarFocus: 'Hedging language: tend to, appear to, it seems that, arguably',
  isReviewDay: false,
  blocks: makeBlocks('day-b2-2', [
    { type: 'commitment_review', title: 'Revisión del compromiso anterior', minutes: 5 },
    { type: 'input', title: 'Podcast: The art of persuasion in business', minutes: 15 },
    { type: 'vocabulary', title: 'Vocabulario: Language for argument and debate', minutes: 10 },
    { type: 'grammar', title: 'Gramática: Hedging and softening', minutes: 15 },
    { type: 'simulation', title: 'Simulación: Defend your proposal in a board meeting', minutes: 20 },
    { type: 'evaluation', title: 'Evaluación del día', minutes: 10 },
  ]),
  quiz: {
    id: 'quiz-b2-d2',
    dayId: 'day-b2-2',
    passingScore: 75,
    timeLimit: 300,
    questions: [
      {
        id: 'q-b2d2-1',
        type: 'multiple_choice',
        prompt: 'Which sentence best hedges a claim?',
        options: [
          'Remote work is definitely better.',
          'Remote work tends to improve focus for most employees.',
          'Remote work is a fact.',
          'Everyone knows remote work is better.',
        ],
        correctAnswer: 'Remote work tends to improve focus for most employees.',
        explanation: '"Tends to" hedges the claim, acknowledging it isn\'t universal.',
      },
      {
        id: 'q-b2d2-2',
        type: 'fill_blank',
        prompt: 'Complete: "___ the evidence suggests, we cannot draw a definitive conclusion." (While)',
        correctAnswer: 'While',
        explanation: '"While" signals a concession before presenting the main point.',
      },
      {
        id: 'q-b2d2-3',
        type: 'true_false',
        prompt: '"Arguably" weakens a claim by suggesting it is open to debate.',
        correctAnswer: 'true',
        explanation: '"Arguably" means "one could argue" — it hedges while still asserting a position.',
      },
    ],
  },
}

const dayB2_3: Day = {
  id: 'day-b2-3',
  moduleId: 'mod-b2',
  dayNumber: 3,
  title: 'Entrevistas avanzadas',
  topic: 'Senior-level interviews — behavioral and situational questions',
  objectives: [
    'Puedo usar el método STAR para responder preguntas conductuales.',
    'Puedo hablar de logros y liderazgo con precisión en inglés.',
    'Puedo negociar salario y condiciones en una entrevista senior.',
  ],
  grammarFocus: 'Past perfect to describe prior context: "had already… when…"',
  isReviewDay: false,
  blocks: makeBlocks('day-b2-3', [
    { type: 'commitment_review', title: 'Revisión del compromiso anterior', minutes: 5 },
    { type: 'input', title: 'Video: STAR method — real examples', minutes: 15 },
    { type: 'vocabulary', title: 'Vocabulario: Leadership and achievement language', minutes: 10 },
    { type: 'grammar', title: 'Gramática: Past perfect for context', minutes: 15 },
    { type: 'simulation', title: 'Simulación: Senior manager interview (FAANG style)', minutes: 20 },
    { type: 'evaluation', title: 'Evaluación del día', minutes: 10 },
  ]),
  quiz: {
    id: 'quiz-b2-d3',
    dayId: 'day-b2-3',
    passingScore: 75,
    timeLimit: 300,
    questions: [
      {
        id: 'q-b2d3-1',
        type: 'multiple_choice',
        prompt: 'In the STAR method, "R" stands for:',
        options: ['Result', 'Reason', 'Role', 'Response'],
        correctAnswer: 'Result',
        explanation: 'STAR: Situation, Task, Action, Result — always end with the measurable outcome.',
      },
      {
        id: 'q-b2d3-2',
        type: 'fill_blank',
        prompt: 'Complete: "By the time I joined the team, they ___ already missed two deadlines." (past perfect)',
        correctAnswer: 'had',
        explanation: 'Past perfect: had + past participle. "had already missed" describes an action before another past moment.',
      },
      {
        id: 'q-b2d3-3',
        type: 'error_correction',
        prompt: 'Find the error: "I leaded a team of 10 engineers for two years."',
        correctAnswer: 'I led a team of 10 engineers for two years.',
        explanation: '"Lead" is irregular in the past: lead → led (not "leaded").',
      },
    ],
  },
}

const dayB2_4: Day = {
  id: 'day-b2-4',
  moduleId: 'mod-b2',
  dayNumber: 4,
  title: 'Cultura e interculturalidad',
  topic: 'Cross-cultural communication in global teams',
  objectives: [
    'Puedo comunicarme con sensibilidad cultural en equipos globales.',
    'Puedo reconocer y evitar malentendidos culturales comunes.',
    'Puedo discutir diferencias culturales de forma diplomática.',
  ],
  grammarFocus: 'Reported speech to relay what others said or meant: "She mentioned that…"',
  isReviewDay: false,
  blocks: makeBlocks('day-b2-4', [
    { type: 'commitment_review', title: 'Revisión del compromiso anterior', minutes: 5 },
    { type: 'input', title: 'Lectura: When cultures clash — real stories from global teams', minutes: 15 },
    { type: 'vocabulary', title: 'Vocabulario: Cross-cultural communication terms', minutes: 10 },
    { type: 'grammar', title: 'Gramática: Reported speech', minutes: 15 },
    { type: 'simulation', title: 'Simulación: Navigating a cross-cultural misunderstanding', minutes: 20 },
    { type: 'evaluation', title: 'Evaluación del día', minutes: 10 },
  ]),
  quiz: {
    id: 'quiz-b2-d4',
    dayId: 'day-b2-4',
    passingScore: 75,
    timeLimit: 300,
    questions: [
      {
        id: 'q-b2d4-1',
        type: 'multiple_choice',
        prompt: 'Convert to reported speech: He said, "I will send the report tomorrow."',
        options: [
          'He said he will send the report tomorrow.',
          'He said he would send the report the next day.',
          'He said he sends the report tomorrow.',
          'He told he would send the report tomorrow.',
        ],
        correctAnswer: 'He said he would send the report the next day.',
        explanation: 'Reported speech: "will" → "would", "tomorrow" → "the next day".',
      },
      {
        id: 'q-b2d4-2',
        type: 'fill_blank',
        prompt: 'Complete: "She ___ that the deadline had already passed." (mention)',
        correctAnswer: 'mentioned',
        explanation: '"Mentioned that" is used in reported speech to relay information indirectly.',
      },
      {
        id: 'q-b2d4-3',
        type: 'true_false',
        prompt: 'In many cultures, silence in a meeting means agreement.',
        correctAnswer: 'false',
        explanation: 'Silence can mean disagreement, uncertainty, or respect depending on the culture — context is key.',
      },
    ],
  },
}

const dayB2_5: Day = {
  id: 'day-b2-5',
  moduleId: 'mod-b2',
  dayNumber: 5,
  title: 'Escritura persuasiva',
  topic: 'Proposals, executive summaries, and persuasive reports',
  objectives: [
    'Puedo escribir una propuesta de negocios persuasiva en inglés.',
    'Puedo estructurar un executive summary de forma efectiva.',
    'Puedo usar datos y evidencia para reforzar argumentos escritos.',
  ],
  grammarFocus: 'Noun phrases and nominalization: "the implementation of" vs "implementing"',
  isReviewDay: false,
  blocks: makeBlocks('day-b2-5', [
    { type: 'commitment_review', title: 'Revisión del compromiso anterior', minutes: 5 },
    { type: 'input', title: 'Lectura: Anatomy of a winning business proposal', minutes: 15 },
    { type: 'vocabulary', title: 'Vocabulario: Business proposal language', minutes: 10 },
    { type: 'grammar', title: 'Gramática: Nominalization in formal writing', minutes: 15 },
    { type: 'writing', title: 'Escritura: Escribe una propuesta de 200 palabras', minutes: 25 },
    { type: 'evaluation', title: 'Evaluación del día', minutes: 10 },
  ]),
  quiz: {
    id: 'quiz-b2-d5',
    dayId: 'day-b2-5',
    passingScore: 75,
    timeLimit: 300,
    questions: [
      {
        id: 'q-b2d5-1',
        type: 'multiple_choice',
        prompt: 'Which is the nominalized (more formal) version?',
        options: [
          'We should implement the system.',
          'The implementation of the system is recommended.',
          'Implement the system soon.',
          'The system must be implemented by us.',
        ],
        correctAnswer: 'The implementation of the system is recommended.',
        explanation: 'Nominalization converts verbs to nouns: "implement" → "implementation", making writing more formal.',
      },
      {
        id: 'q-b2d5-2',
        type: 'fill_blank',
        prompt: 'Complete: "This proposal ___ to demonstrate the ROI of the new platform." (aim)',
        correctAnswer: 'aims',
        explanation: '"This proposal aims to" is a standard formal opening for executive summaries.',
      },
      {
        id: 'q-b2d5-3',
        type: 'ordering',
        prompt: 'Order an executive summary: [Recommendations / Background / Problem / Solution / Expected Results]',
        correctAnswer: 'Background / Problem / Solution / Expected Results / Recommendations',
        explanation: 'Standard executive summary flow: context → problem → solution → results → action.',
      },
    ],
  },
}

const dayB2_6: Day = {
  id: 'day-b2-6',
  moduleId: 'mod-b2',
  dayNumber: 6,
  title: 'Repaso y simulacro B2',
  topic: 'Full B2 review — advanced professional English',
  objectives: [
    'Puedo aplicar todo el vocabulario y gramática avanzada de B2.',
    'Puedo participar en una simulación de alto nivel en inglés.',
    'Puedo demostrar que estoy listo/a para el examen final de B2.',
  ],
  grammarFocus: 'Repaso integral: reported speech, past perfect, nominalization, hedging',
  isReviewDay: true,
  blocks: makeBlocks('day-b2-6', [
    { type: 'flashcard_review', title: 'Repaso de todas las flashcards de B2', minutes: 15 },
    { type: 'practice', title: 'Práctica: Ejercicios mixtos B2', minutes: 20 },
    { type: 'simulation', title: 'Simulación final: Executive board presentation', minutes: 25 },
    { type: 'evaluation', title: 'Simulacro de examen B2', minutes: 30 },
  ]),
  quiz: {
    id: 'quiz-b2-d6',
    dayId: 'day-b2-6',
    passingScore: 80,
    timeLimit: 600,
    questions: [
      {
        id: 'q-b2d6-1',
        type: 'multiple_choice',
        prompt: 'Which sentence uses past perfect correctly?',
        options: [
          'The client left before we explained the proposal.',
          'The client had left before we explained the proposal.',
          'The client has left before we explained the proposal.',
          'The client was left before we explained the proposal.',
        ],
        correctAnswer: 'The client had left before we explained the proposal.',
        explanation: 'Past perfect (had + pp) describes an action completed before another past event.',
      },
      {
        id: 'q-b2d6-2',
        type: 'fill_blank',
        prompt: 'Complete: "She mentioned that the report ___ not been approved yet." (have)',
        correctAnswer: 'had',
        explanation: 'Reported speech with past perfect: "has not been" → "had not been".',
      },
      {
        id: 'q-b2d6-3',
        type: 'error_correction',
        prompt: 'Find the error: "Despite of her experience, she was nervous during the presentation."',
        correctAnswer: 'Despite her experience, she was nervous during the presentation.',
        explanation: '"Despite" is not followed by "of". Use "in spite of" if you want the preposition.',
      },
    ],
  },
}

// ─── C1 Days ──────────────────────────────────────────────────────────────────

const dayC1_1: Day = {
  id: 'day-c1-1',
  moduleId: 'mod-c1',
  dayNumber: 1,
  title: 'Comunicación ejecutiva',
  topic: 'C-suite communication — clarity, authority, and vision',
  objectives: [
    'Puedo comunicarme con autoridad y claridad en contextos ejecutivos.',
    'Puedo estructurar mensajes complejos con precisión estratégica.',
    'Puedo liderar conversaciones de alto impacto en inglés.',
  ],
  grammarFocus: 'Inversion for emphasis: "Not only did we… but we also…"',
  isReviewDay: false,
  blocks: makeBlocks('day-c1-1', [
    { type: 'commitment_review', title: 'Revisión del compromiso anterior', minutes: 5 },
    { type: 'input', title: 'Lectura: Jeff Bezos\'s shareholder letters — a language analysis', minutes: 15 },
    { type: 'vocabulary', title: 'Vocabulario: Executive vocabulary — clarity and vision', minutes: 10 },
    { type: 'grammar', title: 'Gramática: Inversion for emphasis', minutes: 15 },
    { type: 'simulation', title: 'Simulación: Presenting a strategic vision to the board', minutes: 25 },
    { type: 'evaluation', title: 'Evaluación del día', minutes: 10 },
  ]),
  quiz: {
    id: 'quiz-c1-d1',
    dayId: 'day-c1-1',
    passingScore: 80,
    timeLimit: 300,
    questions: [
      {
        id: 'q-c1d1-1',
        type: 'multiple_choice',
        prompt: 'Which sentence uses inversion correctly?',
        options: [
          'Not only we reduced costs, but we also improved quality.',
          'Not only did we reduce costs, but we also improved quality.',
          'Not only we did reduce costs, but we also improved quality.',
          'Not only we reduced costs, but also we improved quality.',
        ],
        correctAnswer: 'Not only did we reduce costs, but we also improved quality.',
        explanation: 'Inversion after "not only": auxiliary (did) comes before subject (we).',
      },
      {
        id: 'q-c1d1-2',
        type: 'fill_blank',
        prompt: 'Complete: "___ had we launched the product than demand exceeded supply." (Barely/No sooner)',
        correctAnswer: 'No sooner',
        explanation: '"No sooner…than" means immediately after. It requires inversion: "No sooner had we…".',
      },
      {
        id: 'q-c1d1-3',
        type: 'true_false',
        prompt: '"Under no circumstances should you share this data externally" is a formal prohibition.',
        correctAnswer: 'true',
        explanation: '"Under no circumstances" with inversion is a very strong formal prohibition.',
      },
    ],
  },
}

const dayC1_2: Day = {
  id: 'day-c1-2',
  moduleId: 'mod-c1',
  dayNumber: 2,
  title: 'Inglés académico avanzado',
  topic: 'Academic English — research, critiquing, and synthesizing',
  objectives: [
    'Puedo redactar y criticar textos académicos en inglés.',
    'Puedo sintetizar múltiples fuentes en un argumento cohesivo.',
    'Puedo usar el lenguaje académico con precisión y naturalidad.',
  ],
  grammarFocus: 'Passive constructions in academic writing: "It has been argued that…", "It is widely accepted that…"',
  isReviewDay: false,
  blocks: makeBlocks('day-c1-2', [
    { type: 'commitment_review', title: 'Revisión del compromiso anterior', minutes: 5 },
    { type: 'input', title: 'Lectura: Critique of a journal article abstract', minutes: 15 },
    { type: 'vocabulary', title: 'Vocabulario: Academic language for analysis and critique', minutes: 10 },
    { type: 'grammar', title: 'Gramática: Impersonal passive in academic writing', minutes: 15 },
    { type: 'writing', title: 'Escritura: Redacta un abstract de 150 palabras', minutes: 25 },
    { type: 'evaluation', title: 'Evaluación del día', minutes: 10 },
  ]),
  quiz: {
    id: 'quiz-c1-d2',
    dayId: 'day-c1-2',
    passingScore: 80,
    timeLimit: 300,
    questions: [
      {
        id: 'q-c1d2-1',
        type: 'multiple_choice',
        prompt: 'Which phrasing is most appropriate for an academic argument?',
        options: [
          'Everybody knows that climate change is real.',
          'It has been widely documented that climate change poses significant risks.',
          'Climate change is real and everyone agrees.',
          'Scientists think that climate change might be real.',
        ],
        correctAnswer: 'It has been widely documented that climate change poses significant risks.',
        explanation: 'Academic writing uses impersonal passive and precise language to present established facts.',
      },
      {
        id: 'q-c1d2-2',
        type: 'fill_blank',
        prompt: 'Complete: "The findings ___ that further research is warranted." (suggest)',
        correctAnswer: 'suggest',
        explanation: '"The findings suggest" is a standard academic phrase to present conclusions without overclaiming.',
      },
      {
        id: 'q-c1d2-3',
        type: 'error_correction',
        prompt: 'Find the error: "This study aims at understanding the impact of AI on employment."',
        correctAnswer: 'This study aims to understand the impact of AI on employment.',
        explanation: '"Aim to + base verb" is correct. "Aim at" is typically used with a noun or gerund in informal contexts.',
      },
    ],
  },
}

const dayC1_3: Day = {
  id: 'day-c1-3',
  moduleId: 'mod-c1',
  dayNumber: 3,
  title: 'Modismos y expresiones avanzadas',
  topic: 'Idioms, collocations, and advanced expressions',
  objectives: [
    'Puedo usar y entender modismos profesionales comunes.',
    'Puedo reconocer colocaciones avanzadas en contexto.',
    'Puedo sonar natural y fluido como un hablante de nivel alto.',
  ],
  grammarFocus: 'Mixed conditionals: "If I had studied harder, I would be fluent now."',
  isReviewDay: false,
  blocks: makeBlocks('day-c1-3', [
    { type: 'commitment_review', title: 'Revisión del compromiso anterior', minutes: 5 },
    { type: 'input', title: 'Podcast: Business idioms native speakers actually use', minutes: 15 },
    { type: 'vocabulary', title: 'Vocabulario: 15 essential business idioms', minutes: 15 },
    { type: 'grammar', title: 'Gramática: Mixed conditionals', minutes: 15 },
    { type: 'simulation', title: 'Simulación: Casual executive lunch conversation', minutes: 20 },
    { type: 'evaluation', title: 'Evaluación del día', minutes: 10 },
  ]),
  quiz: {
    id: 'quiz-c1-d3',
    dayId: 'day-c1-3',
    passingScore: 80,
    timeLimit: 300,
    questions: [
      {
        id: 'q-c1d3-1',
        type: 'multiple_choice',
        prompt: '"We need to think outside the box on this project" means:',
        options: [
          'We need to work in a different office.',
          'We need creative, unconventional solutions.',
          'We need to find a physical box.',
          'We need more space to work.',
        ],
        correctAnswer: 'We need creative, unconventional solutions.',
        explanation: '"Think outside the box" means to approach problems creatively and unconventionally.',
      },
      {
        id: 'q-c1d3-2',
        type: 'fill_blank',
        prompt: 'Complete the mixed conditional: "If I ___ started earlier, I would be fluent by now." (past perfect)',
        correctAnswer: 'had',
        explanation: 'Mixed conditional: If + past perfect (had started) → would + present (be fluent now).',
      },
      {
        id: 'q-c1d3-3',
        type: 'multiple_choice',
        prompt: '"Let\'s circle back on this" in a business meeting means:',
        options: [
          'Let\'s draw circles.',
          'Let\'s return to this topic later.',
          'Let\'s end the meeting.',
          'Let\'s agree on this point.',
        ],
        correctAnswer: 'Let\'s return to this topic later.',
        explanation: '"Circle back" means to revisit a topic or idea at a later point in time.',
      },
    ],
  },
}

const dayC1_4: Day = {
  id: 'day-c1-4',
  moduleId: 'mod-c1',
  dayNumber: 4,
  title: 'Comunicación intercultural avanzada',
  topic: 'High-stakes intercultural communication and diplomacy',
  objectives: [
    'Puedo navegar conversaciones culturalmente sensibles en inglés.',
    'Puedo ajustar mi comunicación a audiencias globales diversas.',
    'Puedo manejar conflictos y malentendidos interculturales con diplomacia.',
  ],
  grammarFocus: 'Cleft sentences for emphasis: "What we need is…", "It was the communication that failed…"',
  isReviewDay: false,
  blocks: makeBlocks('day-c1-4', [
    { type: 'commitment_review', title: 'Revisión del compromiso anterior', minutes: 5 },
    { type: 'input', title: 'Lectura: When a simple "yes" means "no" — high-context cultures', minutes: 15 },
    { type: 'vocabulary', title: 'Vocabulario: Diplomacy and cross-cultural vocabulary', minutes: 10 },
    { type: 'grammar', title: 'Gramática: Cleft sentences for precision', minutes: 15 },
    { type: 'simulation', title: 'Simulación: Managing a cross-cultural conflict with a client', minutes: 20 },
    { type: 'evaluation', title: 'Evaluación del día', minutes: 10 },
  ]),
  quiz: {
    id: 'quiz-c1-d4',
    dayId: 'day-c1-4',
    passingScore: 80,
    timeLimit: 300,
    questions: [
      {
        id: 'q-c1d4-1',
        type: 'multiple_choice',
        prompt: 'Which cleft sentence is grammatically correct?',
        options: [
          'What we need it is a clear strategy.',
          'What we need is a clear strategy.',
          'What we need are a clear strategy.',
          'That we need is a clear strategy.',
        ],
        correctAnswer: 'What we need is a clear strategy.',
        explanation: 'Cleft sentence: "What + clause + is/are + noun phrase". No "it" needed.',
      },
      {
        id: 'q-c1d4-2',
        type: 'fill_blank',
        prompt: 'Complete: "It ___ the lack of transparency that damaged the relationship." (cleft)',
        correctAnswer: 'was',
        explanation: '"It was… that…" is a cleft structure used to emphasize the cause.',
      },
      {
        id: 'q-c1d4-3',
        type: 'true_false',
        prompt: 'In high-context cultures, most communication relies on explicit verbal statements.',
        correctAnswer: 'false',
        explanation: 'High-context cultures rely heavily on implicit cues, relationships, and context — not just words.',
      },
    ],
  },
}

const dayC1_5: Day = {
  id: 'day-c1-5',
  moduleId: 'mod-c1',
  dayNumber: 5,
  title: 'Retórica y persuasión',
  topic: 'Advanced rhetoric, public speaking, and influence',
  objectives: [
    'Puedo hablar en público en inglés con autoridad e impacto.',
    'Puedo usar técnicas retóricas (tríadas, anáforas, preguntas retóricas).',
    'Puedo persuadir e inspirar a una audiencia en inglés.',
  ],
  grammarFocus: 'Subjunctive mood in formal proposals: "I suggest that he submit…", "It is essential that she be…"',
  isReviewDay: false,
  blocks: makeBlocks('day-c1-5', [
    { type: 'commitment_review', title: 'Revisión del compromiso anterior', minutes: 5 },
    { type: 'input', title: 'Video: Obama\'s farewell speech — rhetorical techniques', minutes: 15 },
    { type: 'vocabulary', title: 'Vocabulario: Rhetoric, persuasion, and speech-making', minutes: 10 },
    { type: 'grammar', title: 'Gramática: Subjunctive in formal English', minutes: 15 },
    { type: 'simulation', title: 'Simulación: 3-minute motivational speech to your team', minutes: 20 },
    { type: 'writing', title: 'Escritura: Escribe tu discurso de liderazgo', minutes: 15 },
    { type: 'evaluation', title: 'Evaluación del día', minutes: 10 },
  ]),
  quiz: {
    id: 'quiz-c1-d5',
    dayId: 'day-c1-5',
    passingScore: 80,
    timeLimit: 300,
    questions: [
      {
        id: 'q-c1d5-1',
        type: 'multiple_choice',
        prompt: 'Which sentence uses the subjunctive correctly?',
        options: [
          'I suggest that he submits the report today.',
          'I suggest that he submit the report today.',
          'I suggest that he will submit the report today.',
          'I suggest he submitting the report today.',
        ],
        correctAnswer: 'I suggest that he submit the report today.',
        explanation: 'The subjunctive uses the base form: "suggest/recommend/insist that + subject + base verb".',
      },
      {
        id: 'q-c1d5-2',
        type: 'fill_blank',
        prompt: 'Complete: "It is vital that every team member ___ present at the launch." (be)',
        correctAnswer: 'be',
        explanation: 'Subjunctive: "It is vital/essential/important that + subject + base verb (be, not is)."',
      },
      {
        id: 'q-c1d5-3',
        type: 'multiple_choice',
        prompt: 'Using the same phrase 3 times at the start of sentences is called:',
        options: ['Alliteration', 'Anaphora', 'Metaphor', 'Hyperbole'],
        correctAnswer: 'Anaphora',
        explanation: 'Anaphora is the repetition of a phrase at the beginning of successive clauses for rhetorical effect.',
      },
    ],
  },
}

const dayC1_6: Day = {
  id: 'day-c1-6',
  moduleId: 'mod-c1',
  dayNumber: 6,
  title: 'Simulacro final C1',
  topic: 'Full C1 review and final exam simulation',
  objectives: [
    'Puedo demostrar dominio del inglés a nivel C1 en todas las habilidades.',
    'Puedo sostener una conversación fluida y sofisticada sobre cualquier tema.',
    'Estoy listo/a para el certificado final de C1 de FrizzSpeak.',
  ],
  grammarFocus: 'Repaso integral C1: inversion, cleft sentences, subjunctive, mixed conditionals, rhetoric',
  isReviewDay: true,
  blocks: makeBlocks('day-c1-6', [
    { type: 'flashcard_review', title: 'Repaso de todas las flashcards A1→C1', minutes: 20 },
    { type: 'practice', title: 'Práctica: Ejercicios de examen Cambridge C1', minutes: 25 },
    { type: 'simulation', title: 'Simulación final: International conference panel', minutes: 30 },
    { type: 'writing', title: 'Escritura final: Essay académico de 300 palabras', minutes: 30 },
    { type: 'evaluation', title: 'Examen final C1 — ¡Tu momento de brillar!', minutes: 45 },
  ]),
  quiz: {
    id: 'quiz-c1-d6',
    dayId: 'day-c1-6',
    passingScore: 85,
    timeLimit: 900,
    questions: [
      {
        id: 'q-c1d6-1',
        type: 'multiple_choice',
        prompt: 'Which sentence demonstrates the most sophisticated use of English?',
        options: [
          'We didn\'t have money so we stopped the project.',
          'Due to insufficient funding, the project had to be discontinued.',
          'The project stopped because there was no money.',
          'No money means no project.',
        ],
        correctAnswer: 'Due to insufficient funding, the project had to be discontinued.',
        explanation: 'C1 writing uses nominalization, passive voice, and formal vocabulary for precision.',
      },
      {
        id: 'q-c1d6-2',
        type: 'fill_blank',
        prompt: 'Complete: "Had I ___ the risks earlier, I would have made a different decision." (know)',
        correctAnswer: 'known',
        explanation: 'Conditional inversion: "Had I known…" replaces "If I had known…" in formal register.',
      },
      {
        id: 'q-c1d6-3',
        type: 'error_correction',
        prompt: 'Find the error: "Not only she delivered the project on time, but she also exceeded the targets."',
        correctAnswer: 'Not only did she deliver the project on time, but she also exceeded the targets.',
        explanation: 'Inversion after "not only": auxiliary (did) must precede the subject (she).',
      },
    ],
  },
}

// ─── Modules ─────────────────────────────────────────────────────────────────

export const moduleA1: Module = {
  id: 'mod-a1',
  language: 'english',
  level: 'A1',
  title: 'Saludos y presentaciones básicas',
  description: 'Aprende a comunicarte en inglés desde cero: saluda, preséntate, habla de tu familia y describe tu rutina diaria.',
  outcomeDescription:
    'Al terminar A1 puedes presentarte en inglés, saludar y despedirte, dar información personal básica, hablar sobre tu familia y describir tu rutina diaria con confianza en contextos profesionales y sociales sencillos.',
  totalDays: 6,
  days: [day1, day2, day3, day4, day5, day6],
}

export const moduleA2: Module = {
  id: 'mod-a2',
  language: 'english',
  level: 'A2',
  title: 'Comunicación cotidiana y trabajo',
  description: 'Amplía tu inglés para hablar del pasado, hacer planes, ir a una entrevista de trabajo y manejarte en situaciones cotidianas.',
  outcomeDescription:
    'Al terminar A2 puedes narrar experiencias pasadas, hacer y recibir invitaciones, hablar de planes, comparar opciones y desenvolverte en una entrevista de trabajo básica en inglés.',
  totalDays: 6,
  days: [dayA2_1, dayA2_2, dayA2_3, dayA2_4, dayA2_5, dayA2_6],
}

export const moduleB1: Module = {
  id: 'mod-b1',
  language: 'english',
  level: 'B1',
  title: 'Inglés profesional intermedio',
  description: 'Desarrolla fluidez para reuniones, presentaciones, correos y negociaciones en el mundo laboral.',
  outcomeDescription:
    'Al terminar B1 puedes participar activamente en reuniones de trabajo, dar presentaciones breves, escribir correos profesionales y entender podcasts y artículos sobre temas familiares.',
  totalDays: 6,
  days: [
    {
      id: 'day-b1-1',
      moduleId: 'mod-b1',
      dayNumber: 1,
      title: 'Reuniones de trabajo',
      topic: 'Business meetings — language and etiquette',
      objectives: [
        'Puedo participar en una reunión de trabajo en inglés.',
        'Puedo dar mi opinión y reaccionar a las ideas de otros.',
        'Puedo interrumpir con cortesía y pedir aclaraciones.',
      ],
      grammarFocus: 'Modal verbs for suggestions and opinions (should, could, might)',
      isReviewDay: false,
      blocks: makeBlocks('day-b1-1', [
        { type: 'commitment_review', title: 'Revisión del compromiso anterior', minutes: 5 },
        { type: 'input', title: 'Podcast: Running an effective meeting', minutes: 15 },
        { type: 'vocabulary', title: 'Vocabulario: Meeting expressions', minutes: 10 },
        { type: 'grammar', title: 'Gramática: Modales de sugerencia', minutes: 15 },
        { type: 'simulation', title: 'Simulación: Weekly team meeting', minutes: 20 },
        { type: 'evaluation', title: 'Evaluación del día', minutes: 10 },
      ]),
      quiz: {
        id: 'quiz-b1-d1',
        dayId: 'day-b1-1',
        passingScore: 75,
        timeLimit: 300,
        questions: [
          {
            id: 'q-b1d1-1',
            type: 'multiple_choice',
            prompt: 'To politely interrupt in a meeting you say:',
            options: ['Shut up, I have something to say.', 'Sorry to interrupt, but…', 'Hey! Listen to me.', 'Stop talking.'],
            correctAnswer: 'Sorry to interrupt, but…',
            explanation: '"Sorry to interrupt, but…" is the polite way to interject.',
          },
          {
            id: 'q-b1d1-2',
            type: 'fill_blank',
            prompt: 'Complete: "We ___ consider a different approach." (suggestion)',
            correctAnswer: 'could',
            explanation: '"Could" is softer and more polite for making suggestions.',
          },
          {
            id: 'q-b1d1-3',
            type: 'true_false',
            prompt: '"Let\'s take this offline" means to continue discussing privately.',
            correctAnswer: 'true',
            explanation: '"Take it offline" is a common business expression.',
          },
        ],
      },
    },
    {
      id: 'day-b1-2',
      moduleId: 'mod-b1',
      dayNumber: 2,
      title: 'Correos profesionales',
      topic: 'Professional email writing',
      objectives: [
        'Puedo escribir correos profesionales claros y formales.',
        'Puedo usar las frases de apertura y cierre correctas.',
        'Puedo adaptar el tono según el destinatario.',
      ],
      grammarFocus: 'Formal vs informal register — vocabulary choices',
      isReviewDay: false,
      blocks: makeBlocks('day-b1-2', [
        { type: 'commitment_review', title: 'Revisión del compromiso anterior', minutes: 5 },
        { type: 'input', title: 'Lectura: Sample professional emails', minutes: 10 },
        { type: 'vocabulary', title: 'Vocabulario: Email phrases and expressions', minutes: 15 },
        { type: 'grammar', title: 'Gramática: Registro formal vs informal', minutes: 10 },
        { type: 'writing', title: 'Práctica: Escribe un correo de seguimiento', minutes: 20 },
        { type: 'evaluation', title: 'Evaluación del día', minutes: 10 },
      ]),
      quiz: {
        id: 'quiz-b1-d2',
        dayId: 'day-b1-2',
        passingScore: 75,
        timeLimit: 300,
        questions: [
          {
            id: 'q-b1d2-1',
            type: 'multiple_choice',
            prompt: 'Which is the most professional email opening?',
            options: ['Hey John,', 'Dear Mr. Smith,', 'Yo John,', 'Hi there,'],
            correctAnswer: 'Dear Mr. Smith,',
            explanation: '"Dear [Title] [Surname]" is the standard formal email opening.',
          },
          {
            id: 'q-b1d2-2',
            type: 'fill_blank',
            prompt: 'Complete: "___ to your prompt reply." (formal closing phrase)',
            correctAnswer: 'I look forward',
            explanation: '"I look forward to…" is a standard professional email closing.',
          },
          {
            id: 'q-b1d2-3',
            type: 'error_correction',
            prompt: 'Find the error: "I am writting to inquire about the position."',
            correctAnswer: 'I am writing to inquire about the position.',
            explanation: '"Write" doubles the t only in British English in some cases — standard is "writing".',
          },
        ],
      },
    },
    {
      id: 'day-b1-3',
      moduleId: 'mod-b1',
      dayNumber: 3,
      title: 'Presentaciones orales',
      topic: 'Giving presentations and structuring ideas',
      objectives: [
        'Puedo estructurar una presentación en inglés.',
        'Puedo usar marcadores del discurso para conectar ideas.',
        'Puedo responder preguntas al final de una presentación.',
      ],
      grammarFocus: 'Discourse markers: firstly, furthermore, in conclusion',
      isReviewDay: false,
      blocks: makeBlocks('day-b1-3', [
        { type: 'commitment_review', title: 'Revisión del compromiso anterior', minutes: 5 },
        { type: 'input', title: 'Video: TED Talk structure analysis', minutes: 15 },
        { type: 'vocabulary', title: 'Vocabulario: Presentation language', minutes: 10 },
        { type: 'grammar', title: 'Gramática: Discourse markers', minutes: 15 },
        { type: 'simulation', title: 'Simulación: 2-minute elevator pitch', minutes: 20 },
        { type: 'evaluation', title: 'Evaluación del día', minutes: 10 },
      ]),
      quiz: {
        id: 'quiz-b1-d3',
        dayId: 'day-b1-3',
        passingScore: 75,
        timeLimit: 300,
        questions: [
          {
            id: 'q-b1d3-1',
            type: 'ordering',
            prompt: 'Order the presentation sections: [Conclusion / Introduction / Main points / Q&A]',
            correctAnswer: 'Introduction / Main points / Conclusion / Q&A',
            explanation: 'Standard presentation structure: Intro → Main → Conclusion → Q&A.',
          },
          {
            id: 'q-b1d3-2',
            type: 'multiple_choice',
            prompt: 'To add a second point in a presentation you say:',
            options: ['Also and then', 'Furthermore,', 'But more', 'Then too'],
            correctAnswer: 'Furthermore,',
            explanation: '"Furthermore" is a formal discourse marker to add information.',
          },
          {
            id: 'q-b1d3-3',
            type: 'fill_blank',
            prompt: 'Complete: "___ conclusion, I would like to emphasize…"',
            correctAnswer: 'In',
            explanation: '"In conclusion" signals the end of the presentation.',
          },
        ],
      },
    },
    {
      id: 'day-b1-4',
      moduleId: 'mod-b1',
      dayNumber: 4,
      title: 'Negociaciones básicas',
      topic: 'Negotiation language and strategies',
      objectives: [
        'Puedo hacer y responder a propuestas en inglés.',
        'Puedo usar el lenguaje de negociación con tacto.',
        'Puedo llegar a un acuerdo en una conversación de negocios.',
      ],
      grammarFocus: 'Conditionals for negotiation: "If you…, we could…"',
      isReviewDay: false,
      blocks: makeBlocks('day-b1-4', [
        { type: 'commitment_review', title: 'Revisión del compromiso anterior', minutes: 5 },
        { type: 'input', title: 'Podcast: Negotiation tactics that work', minutes: 15 },
        { type: 'vocabulary', title: 'Vocabulario: Negotiation phrases', minutes: 10 },
        { type: 'grammar', title: 'Gramática: Condicionales para negociación', minutes: 15 },
        { type: 'simulation', title: 'Simulación: Salary negotiation', minutes: 20 },
        { type: 'evaluation', title: 'Evaluación del día', minutes: 10 },
      ]),
      quiz: {
        id: 'quiz-b1-d4',
        dayId: 'day-b1-4',
        passingScore: 75,
        timeLimit: 300,
        questions: [
          {
            id: 'q-b1d4-1',
            type: 'multiple_choice',
            prompt: 'Which is a polite way to make a counteroffer?',
            options: [
              'No, that\'s too low.',
              'If you could increase the offer slightly, we would be very interested.',
              'That\'s not good enough.',
              'I want more money.',
            ],
            correctAnswer: 'If you could increase the offer slightly, we would be very interested.',
            explanation: 'Conditional structures with "if" make proposals sound polite and tentative.',
          },
          {
            id: 'q-b1d4-2',
            type: 'fill_blank',
            prompt: 'Complete: "Let\'s ___ a compromise." (reach/find)',
            correctAnswer: 'find',
            explanation: '"Find a compromise" or "reach a compromise" are both correct collocations.',
          },
          {
            id: 'q-b1d4-3',
            type: 'true_false',
            prompt: '"We\'ll take it or leave it" is a polite negotiation phrase.',
            correctAnswer: 'false',
            explanation: '"Take it or leave it" is an ultimatum — it\'s considered aggressive in most contexts.',
          },
        ],
      },
    },
    {
      id: 'day-b1-5',
      moduleId: 'mod-b1',
      dayNumber: 5,
      title: 'Trabajo en equipo',
      topic: 'Collaboration, delegation, and feedback',
      objectives: [
        'Puedo colaborar eficientemente en equipo en inglés.',
        'Puedo dar y recibir feedback constructivo.',
        'Puedo delegar tareas y hacer seguimiento.',
      ],
      grammarFocus: 'Passive voice for describing processes and responsibilities',
      isReviewDay: false,
      blocks: makeBlocks('day-b1-5', [
        { type: 'commitment_review', title: 'Revisión del compromiso anterior', minutes: 5 },
        { type: 'input', title: 'Lectura: Giving effective feedback', minutes: 10 },
        { type: 'vocabulary', title: 'Vocabulario: Teamwork expressions', minutes: 10 },
        { type: 'grammar', title: 'Gramática: Voz pasiva', minutes: 15 },
        { type: 'simulation', title: 'Simulación: Team project update meeting', minutes: 20 },
        { type: 'writing', title: 'Escritura: Performance feedback email', minutes: 10 },
        { type: 'evaluation', title: 'Evaluación del día', minutes: 10 },
      ]),
      quiz: {
        id: 'quiz-b1-d5',
        dayId: 'day-b1-5',
        passingScore: 75,
        timeLimit: 300,
        questions: [
          {
            id: 'q-b1d5-1',
            type: 'multiple_choice',
            prompt: 'Which is constructive feedback?',
            options: [
              'Your presentation was bad.',
              'Your presentation was great, but you could use more data next time.',
              'Nobody liked your presentation.',
              'You need to improve everything.',
            ],
            correctAnswer: 'Your presentation was great, but you could use more data next time.',
            explanation: 'Constructive feedback acknowledges strengths and suggests specific improvements.',
          },
          {
            id: 'q-b1d5-2',
            type: 'fill_blank',
            prompt: 'Convert to passive: "The team completed the report." → "The report ___ by the team."',
            correctAnswer: 'was completed',
            explanation: 'Passive: subject + was/were + past participle.',
          },
          {
            id: 'q-b1d5-3',
            type: 'true_false',
            prompt: '"Could you handle this?" is a polite way to delegate.',
            correctAnswer: 'true',
            explanation: '"Could you…?" is a polite request form used for delegation.',
          },
        ],
      },
    },
    {
      id: 'day-b1-6',
      moduleId: 'mod-b1',
      dayNumber: 6,
      title: 'Repaso y simulacro B1',
      topic: 'Full B1 review and mock exam',
      objectives: [
        'Puedo aplicar todo el vocabulario profesional de B1.',
        'Puedo participar en una simulación de entorno laboral completa.',
        'Puedo demostrar que estoy listo/a para el examen final de B1.',
      ],
      grammarFocus: 'Repaso integral de B1: modales, pasado, pasiva, condicionales',
      isReviewDay: true,
      blocks: makeBlocks('day-b1-6', [
        { type: 'flashcard_review', title: 'Repaso de todas las flashcards de B1', minutes: 15 },
        { type: 'practice', title: 'Práctica: Ejercicios mixtos B1', minutes: 20 },
        { type: 'simulation', title: 'Simulación final: Full business scenario', minutes: 25 },
        { type: 'evaluation', title: 'Simulacro de examen B1', minutes: 30 },
      ]),
      quiz: {
        id: 'quiz-b1-d6',
        dayId: 'day-b1-6',
        passingScore: 80,
        timeLimit: 600,
        questions: [
          {
            id: 'q-b1d6-1',
            type: 'multiple_choice',
            prompt: 'Which sentence uses the passive voice correctly?',
            options: [
              'The report was wrote by Ana.',
              'The report was written by Ana.',
              'The report was write by Ana.',
              'The report written by Ana.',
            ],
            correctAnswer: 'The report was written by Ana.',
            explanation: 'Passive = was/were + past participle. "Write" → "written".',
          },
          {
            id: 'q-b1d6-2',
            type: 'fill_blank',
            prompt: 'Complete: "If we ___ now, we would meet the deadline." (start)',
            correctAnswer: 'started',
            explanation: 'Second conditional: If + past simple, would + base verb.',
          },
          {
            id: 'q-b1d6-3',
            type: 'error_correction',
            prompt: 'Find the error: "I suggest to review the proposal before Monday."',
            correctAnswer: 'I suggest reviewing the proposal before Monday.',
            explanation: '"Suggest" is followed by a gerund (-ing), not an infinitive.',
          },
        ],
      },
    },
  ],
}

export const moduleB2: Module = {
  id: 'mod-b2',
  language: 'english',
  level: 'B2',
  title: 'Inglés avanzado y liderazgo',
  description: 'Domina el inglés para entornos exigentes: escritura académica, argumentación, entrevistas senior y comunicación intercultural.',
  outcomeDescription:
    'Al terminar B2 puedes escribir informes ejecutivos, defender propuestas ante stakeholders, manejar entrevistas de alto nivel y comunicarte eficazmente en equipos globales multiculturales.',
  totalDays: 6,
  days: [dayB2_1, dayB2_2, dayB2_3, dayB2_4, dayB2_5, dayB2_6],
}

export const moduleC1: Module = {
  id: 'mod-c1',
  language: 'english',
  level: 'C1',
  title: 'Dominio profesional C1',
  description: 'Alcanza la fluidez de un profesional global: comunicación ejecutiva, retórica, inglés académico y expresión sofisticada.',
  outcomeDescription:
    'Al terminar C1 tienes pleno dominio del inglés profesional y académico. Puedes liderar reuniones internacionales, dar discursos persuasivos, escribir con precisión académica y comunicarte con la confianza de un hablante avanzado.',
  totalDays: 6,
  days: [dayC1_1, dayC1_2, dayC1_3, dayC1_4, dayC1_5, dayC1_6],
}

export const allModules: Module[] = [moduleA1, moduleA2, moduleB1, moduleB2, moduleC1]
