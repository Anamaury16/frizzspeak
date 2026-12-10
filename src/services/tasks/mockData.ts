import type { Task } from '../../types'

// Today = 2026-11-02
// Yesterday = 2026-11-01
// 3 days ago = 2026-10-30

export const allTasks: Task[] = [
  // ─── Task 1: Pending song ────────────────────────────────────────────────
  {
    id: 'task-1',
    enrollmentId: 'enr-1',
    dayId: 'day-a1-1',
    type: 'song',
    title: 'Shape of You',
    artist: 'Ed Sheeran',
    platform: 'Spotify',
    url: 'https://open.spotify.com/track/7qiZfU4dY1lWllzX7mPBI3',
    durationMinutes: 4,   // 3:53 rounded up
    level: 'A1',
    instructions:
      'Escucha la canción dos veces completas. La primera vez disfrútala. La segunda vez, escribe al menos 5 palabras en inglés que reconozcas o que sean nuevas para ti. Presta especial atención a las palabras del vocabulario del Día 1.',
    wordsToFind: ['shape', 'get up', 'every day'],
    verificationNote:
      'Escribe aquí las 5 palabras que encontraste en la canción y una oración con cada una.',
    status: 'pending',
    assignedAt: '2026-10-31T11:45:00.000Z',
  },

  // ─── Task 2: Pending podcast ─────────────────────────────────────────────
  {
    id: 'task-2',
    enrollmentId: 'enr-1',
    dayId: 'day-a1-2',
    type: 'podcast',
    title: 'English Learning for Curious Minds — Episode 42: Daily Routines',
    platform: 'Apple Podcasts',
    url: 'https://podcasts.apple.com/podcast/english-learning-for-curious-minds/id1234567890',
    durationMinutes: 12,
    level: 'A1',
    instructions:
      'Escucha el episodio una vez completo. Después responde: ¿Cuál es la rutina del presentador? ¿Qué palabras de vocabulario de esta semana escuchaste? Escribe al menos 3 frases sobre tu propia rutina diaria inspirándote en el episodio.',
    wordsToFind: ['wake up', 'routine', 'breakfast', 'commute', 'schedule'],
    verificationNote:
      'Escribe aquí 3 frases sobre tu rutina diaria usando vocabulario del episodio.',
    status: 'pending',
    assignedAt: '2026-11-02T08:00:00.000Z',
  },

  // ─── Task 3: Completed podcast (3 days ago) ───────────────────────────────
  {
    id: 'task-3',
    enrollmentId: 'enr-1',
    dayId: 'day-a1-1',
    type: 'podcast',
    title: '6 Minute English — How do you introduce yourself?',
    platform: 'BBC Learning English',
    url: 'https://www.bbc.co.uk/learningenglish/english/features/6-minute-english',
    durationMinutes: 6,
    level: 'A1',
    instructions:
      'Escucha el podcast de 6 minutos de la BBC. Intenta reconocer las frases de presentación que aprendiste hoy. Escribe en tus notas las 3 frases más útiles que escuchaste.',
    wordsToFind: ['introduce', 'name', 'pleasure', 'meet', 'colleague'],
    verificationNote:
      'Escribe aquí las 3 frases más útiles que escuchaste en el podcast.',
    status: 'completed',
    assignedAt: '2026-10-30T08:00:00.000Z',
    completedAt: '2026-10-30T20:15:00.000Z',
    userNotes:
      'Escuché el podcast dos veces. Las frases que más me gustaron fueron: "Let me introduce myself", "It\'s a pleasure to meet you" y "What do you do for a living?". También aprendí que "colleague" significa compañero de trabajo, que es diferente a "coworker".',
    verificationResult:
      '¡Excelente trabajo! Identificaste correctamente las frases clave. "Let me introduce myself" es perfecta para presentaciones formales. Nota: tanto "colleague" como "coworker" son correctos, pero "colleague" es más formal. ¡Sigue así!',
  },
]
