import type { Game, GameRecord } from '../../types'

// ─── All 12 games ────────────────────────────────────────────────────────────

export const allGames: Game[] = [
  {
    id: 'word_rush',
    name: 'Word Rush',
    description: 'Responde lo más rápido posible a las tarjetas de vocabulario. ¡Contra el reloj!',
    practices: 'Vocabulario, velocidad de respuesta',
    durationMinutes: 5,
    available: true,
  },
  {
    id: 'wordle',
    name: 'Wordle',
    description: 'Adivina la palabra de 5 letras en 6 intentos. ¡Con palabras comunes!',
    practices: 'Vocabulario, ortografía',
    durationMinutes: 10,
    available: true,
  },
  {
    id: 'phrasal_verb_builder',
    name: 'Phrasal Verb Builder',
    description: 'Combina verbos y partículas para construir los phrasal verbs correctos.',
    practices: 'Phrasal verbs, comprensión',
    durationMinutes: 8,
    available: true,
  },
  {
    id: 'listening_bingo',
    name: 'Listening Bingo',
    description: 'Escucha y marca las palabras que oigas en tu cartón de bingo.',
    practices: 'Escucha, vocabulario',
    durationMinutes: 10,
    available: true,
  },
  {
    id: 'hangman',
    name: 'Hangman',
    description: 'El clásico juego del ahorcado con palabras de tu nivel.',
    practices: 'Vocabulario, ortografía',
    durationMinutes: 5,
    available: true,
  },
  {
    id: 'error_detective',
    name: 'Error Detective',
    description: 'Encuentra la palabra equivocada en cada frase y descubre por qué.',
    practices: 'Gramática, errores comunes',
    durationMinutes: 10,
    available: true,
  },
  {
    id: 'story_order',
    name: 'Story Order',
    description: 'Ordena las frases para formar una historia coherente en inglés.',
    practices: 'Comprensión lectora, coherencia',
    durationMinutes: 8,
    available: true,
  },
  {
    id: 'sentence_builder',
    name: 'Sentence Builder',
    description: 'Toca las palabras en orden para construir oraciones gramaticalmente correctas.',
    practices: 'Gramática, orden de palabras',
    durationMinutes: 7,
    available: true,
  },
  {
    id: 'escape_room',
    name: 'Escape Room',
    description: 'Resuelve enigmas en inglés para escapar de la sala. ¿Puedes hacerlo en 15 minutos?',
    practices: 'Comprensión, vocabulario, gramática',
    durationMinutes: 15,
    available: true,
  },
  {
    id: 'stress_hunter',
    name: 'Stress Hunter',
    description: 'Identifica la sílaba tónica de las palabras que escuchas.',
    practices: 'Pronunciación, acento',
    durationMinutes: 5,
    available: true,
  },
  {
    id: 'collocation_match',
    name: 'Collocation Match',
    description: 'Empareja los verbos con sus colocaciones correctas.',
    practices: 'Colocaciones, vocabulario',
    durationMinutes: 8,
    available: true,
  },
  {
    id: 'boss_battle',
    name: 'Boss Battle',
    description: 'El desafío final: responde preguntas de todos los tipos para vencer al jefe de nivel.',
    practices: 'Vocabulario y gramática de tu nivel',
    durationMinutes: 20,
    available: true,
  },
]

// ─── Game records for María García (enr-1) ───────────────────────────────────

export const gameRecordsEnr1: GameRecord[] = [
  {
    id: 'gr-001',
    enrollmentId: 'enr-1',
    gameId: 'word_rush',
    score: 450,
    xpEarned: 45,
    wordsFailed: ['excuse me', 'maybe', 'introduce'],
    playedAt: '2026-10-31T19:30:00.000Z',
  },
  {
    id: 'gr-002',
    enrollmentId: 'enr-1',
    gameId: 'wordle',
    score: 100,
    xpEarned: 20,
    wordsFailed: [],
    playedAt: '2026-11-01T20:00:00.000Z',
  },
]
