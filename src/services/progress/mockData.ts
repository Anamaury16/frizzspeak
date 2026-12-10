import type {
  EnrollmentStats,
  ModuleProgress,
  SkillProgress,
  StudySession,
  ErrorPattern,
  DayProgress,
  QuizAttempt,
} from '../../types'

// ─── María García (enr-1) ────────────────────────────────────────────────────

export const statsEnr1: EnrollmentStats = {
  totalXP: 120,
  currentStreak: 3,
  longestStreak: 5,
  totalStudyMinutes: 45,
  completedDays: 1,
  completedModules: 0,
}

const quizAttemptDay1: QuizAttempt = {
  id: 'qa-001',
  quizId: 'quiz-a1-d1',
  enrollmentId: 'enr-1',
  answers: {
    'q-a1d1-1': 'Good morning',
    'q-a1d1-2': 'name',
    'q-a1d1-3': 'true',
  },
  score: 85,
  passed: true,
  completedAt: '2026-10-31T11:30:00.000Z',
}

const dayProgressA1D1: DayProgress = {
  enrollmentId: 'enr-1',
  dayId: 'day-a1-1',
  status: 'completed',
  completedBlocks: [
    'blk-day-a1-1-1',
    'blk-day-a1-1-2',
    'blk-day-a1-1-3',
    'blk-day-a1-1-4',
    'blk-day-a1-1-5',
    'blk-day-a1-1-6',
    'blk-day-a1-1-7',
    'blk-day-a1-1-8',
    'blk-day-a1-1-9',
  ],
  quizAttempts: [quizAttemptDay1],
  bestScore: 85,
  unlockedAt: '2026-10-31T08:00:00.000Z',
  completedAt: '2026-10-31T11:45:00.000Z',
}

const dayProgressA1D2: DayProgress = {
  enrollmentId: 'enr-1',
  dayId: 'day-a1-2',
  status: 'in_progress',
  completedBlocks: ['blk-day-a1-2-1', 'blk-day-a1-2-2', 'blk-day-a1-2-3'],
  quizAttempts: [],
  unlockedAt: '2026-10-31T11:45:00.000Z',
}

const dayProgressA1D3: DayProgress = {
  enrollmentId: 'enr-1',
  dayId: 'day-a1-3',
  status: 'locked',
  completedBlocks: [],
  quizAttempts: [],
}

const dayProgressA1D4: DayProgress = {
  enrollmentId: 'enr-1',
  dayId: 'day-a1-4',
  status: 'locked',
  completedBlocks: [],
  quizAttempts: [],
}

const dayProgressA1D5: DayProgress = {
  enrollmentId: 'enr-1',
  dayId: 'day-a1-5',
  status: 'locked',
  completedBlocks: [],
  quizAttempts: [],
}

const dayProgressA1D6: DayProgress = {
  enrollmentId: 'enr-1',
  dayId: 'day-a1-6',
  status: 'locked',
  completedBlocks: [],
  quizAttempts: [],
}

export const moduleProgressEnr1A1: ModuleProgress = {
  enrollmentId: 'enr-1',
  moduleId: 'mod-a1',
  status: 'in_progress',
  dayProgress: {
    'day-a1-1': dayProgressA1D1,
    'day-a1-2': dayProgressA1D2,
    'day-a1-3': dayProgressA1D3,
    'day-a1-4': dayProgressA1D4,
    'day-a1-5': dayProgressA1D5,
    'day-a1-6': dayProgressA1D6,
  },
  examAttempts: [],
  unlockedAt: '2026-10-31T08:00:00.000Z',
}

export const skillsEnr1: SkillProgress[] = [
  { skill: 'reading', score: 60, label: 'Lectura' },
  { skill: 'listening', score: 55, label: 'Comprensión auditiva' },
  { skill: 'grammar', score: 65, label: 'Gramática' },
  { skill: 'vocabulary', score: 70, label: 'Vocabulario' },
  { skill: 'writing', score: 50, label: 'Escritura' },
]

export const studySessionsEnr1: StudySession[] = [
  { date: '2026-10-27', minutes: 20 },
  { date: '2026-10-28', minutes: 5 },
  { date: '2026-10-29', minutes: 35 },
  { date: '2026-10-30', minutes: 40 },
  { date: '2026-10-31', minutes: 45 },
  { date: '2026-11-01', minutes: 15 },
  { date: '2026-11-02', minutes: 10 },
]

export const errorPatternsEnr1: ErrorPattern[] = [
  {
    type: 'Edad con "to have"',
    count: 4,
    example: '"I have 28 years." → "I am 28 years old."',
    practiceAction: 'Practica la flashcard del error "I have [age] years"',
  },
  {
    type: 'Plural de adjetivos',
    count: 2,
    example: '"She is talls." → "She is tall."',
    practiceAction: 'Practica ejercicios de adjetivos en el Día 5',
  },
  {
    type: 'Do/Make collocations',
    count: 3,
    example: '"do a mistake" → "make a mistake"',
    practiceAction: 'Juega Word Rush filtrando por colocaciones',
  },
]

// ─── Carlos López (enr-2) ────────────────────────────────────────────────────

export const statsEnr2: EnrollmentStats = {
  totalXP: 2800,
  currentStreak: 12,
  longestStreak: 18,
  totalStudyMinutes: 1200,
  completedDays: 14,
  completedModules: 2,
}

// A1 module — fully completed
const completedA1DayProgress = (dayId: string): DayProgress => ({
  enrollmentId: 'enr-2',
  dayId,
  status: 'completed',
  completedBlocks: [],
  quizAttempts: [],
  bestScore: 88,
  unlockedAt: '2026-04-01T08:00:00.000Z',
  completedAt: '2026-04-07T18:00:00.000Z',
})

export const moduleProgressEnr2A1: ModuleProgress = {
  enrollmentId: 'enr-2',
  moduleId: 'mod-a1',
  status: 'completed',
  dayProgress: {
    'day-a1-1': completedA1DayProgress('day-a1-1'),
    'day-a1-2': completedA1DayProgress('day-a1-2'),
    'day-a1-3': completedA1DayProgress('day-a1-3'),
    'day-a1-4': completedA1DayProgress('day-a1-4'),
    'day-a1-5': completedA1DayProgress('day-a1-5'),
    'day-a1-6': completedA1DayProgress('day-a1-6'),
  },
  examAttempts: [
    {
      id: 'ea-001',
      examId: 'exam-a1',
      enrollmentId: 'enr-2',
      sectionScores: {
        reading: 90,
        listening: 85,
        grammar: 88,
        vocabulary: 92,
        writing: 80,
        simulation: 95,
      },
      totalScore: 88,
      passed: true,
      completedAt: '2026-04-15T14:00:00.000Z',
      certificateId: 'cert-001',
    },
  ],
  unlockedAt: '2026-04-01T08:00:00.000Z',
  completedAt: '2026-04-15T14:00:00.000Z',
}

// A2 module — fully completed
const completedA2DayProgress = (dayId: string): DayProgress => ({
  enrollmentId: 'enr-2',
  dayId,
  status: 'completed',
  completedBlocks: [],
  quizAttempts: [],
  bestScore: 82,
  unlockedAt: '2026-05-01T08:00:00.000Z',
  completedAt: '2026-06-10T18:00:00.000Z',
})

export const moduleProgressEnr2A2: ModuleProgress = {
  enrollmentId: 'enr-2',
  moduleId: 'mod-a2',
  status: 'completed',
  dayProgress: {
    'day-a2-1': completedA2DayProgress('day-a2-1'),
    'day-a2-2': completedA2DayProgress('day-a2-2'),
  },
  examAttempts: [
    {
      id: 'ea-002',
      examId: 'exam-a2',
      enrollmentId: 'enr-2',
      sectionScores: {
        reading: 80,
        listening: 78,
        grammar: 85,
        vocabulary: 88,
        writing: 75,
        simulation: 90,
      },
      totalScore: 82,
      passed: true,
      completedAt: '2026-08-20T14:00:00.000Z',
      certificateId: 'cert-002',
    },
  ],
  unlockedAt: '2026-05-01T08:00:00.000Z',
  completedAt: '2026-08-20T14:00:00.000Z',
}

// B1 module — in progress (day 3 of 6)
export const moduleProgressEnr2B1: ModuleProgress = {
  enrollmentId: 'enr-2',
  moduleId: 'mod-b1',
  status: 'in_progress',
  dayProgress: {
    'day-b1-1': {
      enrollmentId: 'enr-2',
      dayId: 'day-b1-1',
      status: 'completed',
      completedBlocks: [],
      quizAttempts: [],
      bestScore: 90,
      unlockedAt: '2026-09-01T08:00:00.000Z',
      completedAt: '2026-09-01T15:00:00.000Z',
    },
    'day-b1-2': {
      enrollmentId: 'enr-2',
      dayId: 'day-b1-2',
      status: 'completed',
      completedBlocks: [],
      quizAttempts: [],
      bestScore: 85,
      unlockedAt: '2026-09-02T08:00:00.000Z',
      completedAt: '2026-09-02T16:00:00.000Z',
    },
    'day-b1-3': {
      enrollmentId: 'enr-2',
      dayId: 'day-b1-3',
      status: 'in_progress',
      completedBlocks: ['blk-day-b1-3-1', 'blk-day-b1-3-2'],
      quizAttempts: [],
      unlockedAt: '2026-11-01T08:00:00.000Z',
    },
    'day-b1-4': {
      enrollmentId: 'enr-2',
      dayId: 'day-b1-4',
      status: 'locked',
      completedBlocks: [],
      quizAttempts: [],
    },
    'day-b1-5': {
      enrollmentId: 'enr-2',
      dayId: 'day-b1-5',
      status: 'locked',
      completedBlocks: [],
      quizAttempts: [],
    },
    'day-b1-6': {
      enrollmentId: 'enr-2',
      dayId: 'day-b1-6',
      status: 'locked',
      completedBlocks: [],
      quizAttempts: [],
    },
  },
  examAttempts: [],
  unlockedAt: '2026-09-01T08:00:00.000Z',
}

export const skillsEnr2: SkillProgress[] = [
  { skill: 'reading', score: 78, label: 'Lectura' },
  { skill: 'listening', score: 72, label: 'Comprensión auditiva' },
  { skill: 'grammar', score: 80, label: 'Gramática' },
  { skill: 'vocabulary', score: 85, label: 'Vocabulario' },
  { skill: 'writing', score: 68, label: 'Escritura' },
]

export const studySessionsEnr2: StudySession[] = [
  { date: '2026-10-27', minutes: 45 },
  { date: '2026-10-28', minutes: 50 },
  { date: '2026-10-29', minutes: 60 },
  { date: '2026-10-30', minutes: 55 },
  { date: '2026-10-31', minutes: 70 },
  { date: '2026-11-01', minutes: 65 },
  { date: '2026-11-02', minutes: 40 },
]

export const errorPatternsEnr2: ErrorPattern[] = [
  {
    type: 'Present perfect vs past simple',
    count: 6,
    example: '"I have seen him yesterday." → "I saw him yesterday."',
    practiceAction: 'Practica los ejercicios de presente perfecto vs pasado simple',
  },
  {
    type: 'Prepositions of time',
    count: 4,
    example: '"at Monday" → "on Monday"',
    practiceAction: 'Repasa las preposiciones de tiempo: at/in/on',
  },
]
