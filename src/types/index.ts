// ─── Dominio: Usuarios ───────────────────────────────────────────────────────

export interface User {
  id: string
  email: string
  fullName: string
  avatarUrl?: string
  createdAt: string
}

export interface AuthSession {
  user: User
  accessToken: string
  expiresAt: string
}

// ─── Dominio: Idiomas y niveles ──────────────────────────────────────────────

export type Language = 'english' | 'portuguese' | 'french'
export type CEFRLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1'
export type StudyMode = 'intensive' | 'semi_intensive' | 'extended'

export interface LanguagePlan {
  id: Language
  name: string
  flag: string
  available: boolean
  comingSoon?: boolean
}

// ─── Dominio: Inscripción ────────────────────────────────────────────────────

export interface Enrollment {
  id: string
  userId: string
  language: Language
  studyMode: StudyMode
  currentLevel: CEFRLevel
  currentModuleId: string
  currentDayNumber: number
  startedAt: string
  updatedAt: string
}

// ─── Dominio: Módulos y días ─────────────────────────────────────────────────

export interface Module {
  id: string
  language: Language
  level: CEFRLevel
  title: string
  description: string
  outcomeDescription: string  // "Al terminar A1 puedes…"
  totalDays: number // siempre 6
  days: Day[]
}

export interface Day {
  id: string
  moduleId: string
  dayNumber: number // 1-6
  title: string
  topic: string
  objectives: string[]  // "Puedo…"
  grammarFocus: string
  isReviewDay: boolean // día 6
  blocks: Block[]
  quiz?: Quiz
  taskId?: string  // compromiso asignado al completar el día
}

// ─── Dominio: Bloques de contenido ──────────────────────────────────────────

export type BlockType =
  | 'commitment_review'
  | 'flashcard_review'
  | 'input'
  | 'vocabulary'
  | 'phrasal_verbs'
  | 'grammar'
  | 'practice'
  | 'simulation'
  | 'writing'
  | 'evaluation'

export interface Block {
  id: string
  dayId: string
  order: number
  type: BlockType
  title: string
  content: BlockContent
  estimatedMinutes: number
}

export type BlockContent =
  | CommitmentReviewContent
  | FlashcardReviewContent
  | InputContent
  | VocabularyContent
  | PhrasalVerbsContent
  | GrammarContent
  | PracticeContent
  | SimulationContent
  | WritingContent
  | EvaluationContent

export interface CommitmentReviewContent {
  type: 'commitment_review'
  questions: string[]
  summary: string
}

export interface FlashcardReviewContent {
  type: 'flashcard_review'
  deckIds: string[]
}

export interface InputContent {
  type: 'input'
  inputType: 'reading' | 'dialogue'
  title: string
  text: string
  audioUrl?: string
  transcript?: string
}

export interface VocabularyContent {
  type: 'vocabulary'
  words: Word[]
}

export interface PhrasalVerbsContent {
  type: 'phrasal_verbs'
  words: Word[]
}

export interface GrammarContent {
  type: 'grammar'
  discoveryQuestion: string
  explanation: string
  examples: { sentence: string; translation: string; highlight?: string }[]
  tip?: string
}

export interface PracticeContent {
  type: 'practice'
  exercises: ExerciseQuestion[]
  gameId?: GameId
}

export interface SimulationContent {
  type: 'simulation'
  character: string
  characterRole: string
  scenario: string
  turns: { speaker: 'character' | 'student'; text: string; audioUrl?: string }[]
  totalTurns: number
}

export interface WritingContent {
  type: 'writing'
  prompt: string
  minWords: number
  requirements: { label: string; target: number }[]
}

export interface EvaluationContent {
  type: 'evaluation'
  questions: ExerciseQuestion[]
  passingScore: number
}

// ─── Dominio: Palabras ───────────────────────────────────────────────────────

export type WordType = 'daily_life' | 'personal' | 'professional' | 'phrasal_verb' | 'collocation' | 'idiom' | 'extra'
export type WordStatus = 'new' | 'learning' | 'mastered'

export interface Word {
  id: string
  word: string
  translation: string
  type: WordType
  level: CEFRLevel
  moduleId: string
  dayNumber: number
  ipa?: string
  approximatePronunciation?: string  // "HE-lo" style, sílaba fuerte en MAYÚSCULAS
  audioUrl?: string
  audioUrlUK?: string
  audioUrlSlow?: string
  exampleSentence: string
  exampleTranslation: string
  trap?: string                       // "La trampa" — solo palabras profesionales
  phrasalVerbSeparable?: boolean
  phrasalVerbUsage?: string
  tipLearn?: string
  tipPractice?: string
  tipRelate?: string
  synonyms?: string[]
  antonyms?: string[]
  collocations?: string[]
  relatedWordIds?: string[]
  imageUrl?: string
}

// ─── Dominio: Flashcards ─────────────────────────────────────────────────────

export type FlashcardType =
  | 'classic'
  | 'reverse'
  | 'cloze'
  | 'listening'
  | 'image'
  | 'pronunciation'
  | 'collocation'
  | 'common_error'

export type SRSRating = 'again' | 'hard' | 'good' | 'easy'

export interface Flashcard {
  id: string
  wordId: string
  word: Word
  type: FlashcardType
  front: string
  back: string
  audioUrl?: string
  imageUrl?: string
  dueDate: string
  interval: number
  easeFactor: number
  repetitions: number
  status: WordStatus
}

export interface FlashcardDeck {
  id: string
  name: string
  wordType?: WordType
  level?: CEFRLevel
  cards: Flashcard[]
  pendingToday: number
}

// ─── Dominio: Ejercicios y quizzes ───────────────────────────────────────────

export type QuestionType =
  | 'multiple_choice'
  | 'true_false'
  | 'fill_blank'
  | 'matching'
  | 'ordering'
  | 'dictation'
  | 'error_correction'

export interface ExerciseQuestion {
  id: string
  type: QuestionType
  prompt: string
  options?: string[]
  correctAnswer: string | string[]
  explanation?: string
  hint?: string
  audioUrl?: string
}

export interface Quiz {
  id: string
  dayId: string
  questions: ExerciseQuestion[]
  passingScore: number
  timeLimit?: number
}

export interface QuizAnswer {
  prompt: string
  answer: string
  expected: string
  correct: boolean
}

export interface QuizAttempt {
  id: string
  quizId: string
  enrollmentId: string
  answers: QuizAnswer[]
  score: number
  passed: boolean
  completedAt: string
}

// ─── Dominio: Examen de nivel ────────────────────────────────────────────────

export type ExamSection = 'reading' | 'listening' | 'grammar' | 'vocabulary' | 'writing' | 'simulation'

export interface LevelExam {
  id: string
  moduleId: string
  level: CEFRLevel
  sections: ExamSection[]
  passingScore: number
  minSectionScore: number
  estimatedMinutes: number
}

export interface ExamAttempt {
  id: string
  examId: string
  enrollmentId: string
  sectionScores: Record<ExamSection, number>
  totalScore: number
  passed: boolean
  completedAt: string
  certificateId?: string
}

// ─── Dominio: Progreso ───────────────────────────────────────────────────────

export type ContentStatus = 'locked' | 'available' | 'in_progress' | 'completed' | 'needs_review'

export interface DayProgress {
  enrollmentId: string
  dayId: string
  status: ContentStatus
  completedBlocks: string[]
  quizAttempts: QuizAttempt[]
  bestScore?: number
  unlockedAt?: string
  completedAt?: string
}

export interface ModuleProgress {
  enrollmentId: string
  moduleId: string
  status: ContentStatus
  dayProgress: Record<string, DayProgress>
  examAttempts: ExamAttempt[]
  /** Tareas sin terminar: mientras haya, no se abre un día nuevo. */
  pendingTasks: number
  unlockedAt?: string
  completedAt?: string
}

export interface EnrollmentStats {
  totalXP: number
  currentStreak: number
  longestStreak: number
  totalStudyMinutes: number
  completedDays: number
  completedModules: number
}

export type SkillName = 'reading' | 'listening' | 'grammar' | 'vocabulary' | 'writing'

export interface SkillProgress {
  skill: SkillName
  score: number
  label: string
}

export interface StudySession {
  date: string
  minutes: number
}

export interface ErrorPattern {
  type: string
  count: number
  example: string
  practiceAction: string
  dayId: string
}

// ─── Dominio: Tareas / Compromisos ──────────────────────────────────────────

export type TaskType = 'song' | 'podcast' | 'video' | 'article'
export type TaskStatus = 'pending' | 'completed'

export interface Task {
  id: string
  enrollmentId: string
  dayId: string
  type: TaskType
  title: string
  artist?: string
  platform: string
  url?: string
  durationMinutes: number
  level: CEFRLevel
  instructions: string
  wordsToFind: string[]
  verificationNote: string
  status: TaskStatus
  completedAt?: string
  userNotes?: string
  verificationResult?: string
  assignedAt: string
}

// ─── Dominio: Notas ──────────────────────────────────────────────────────────

export type NoteTemplate = 'blank' | 'daily' | 'interview_prep' | 'grammar_summary' | 'work_vocabulary'

export interface NoteSection {
  id: string
  title: string
  content: string
  editable: boolean
}

export interface Note {
  id: string
  enrollmentId: string
  title: string
  template: NoteTemplate
  dayId?: string
  moduleId?: string
  level?: CEFRLevel
  sections: NoteSection[]
  tags: string[]
  createdAt: string
  updatedAt: string
  isAutoGenerated: boolean
}

// ─── Dominio: Juegos ─────────────────────────────────────────────────────────

export type GameId =
  | 'word_rush'
  | 'wordle'
  | 'phrasal_verb_builder'
  | 'listening_bingo'
  | 'hangman'
  | 'error_detective'
  | 'story_order'
  | 'sentence_builder'
  | 'escape_room'
  | 'stress_hunter'
  | 'collocation_match'
  | 'boss_battle'
  | 'definition_match'
  | 'category_sort'
  | 'grammar_snap'
  | 'number_dictation'

export interface Game {
  id: GameId
  name: string
  description: string
  practices: string
  durationMinutes: number
  available: boolean
  comingSoon?: boolean
}

export interface GameRecord {
  id: string
  enrollmentId: string
  gameId: GameId
  score: number
  xpEarned: number
  wordsFailed: string[]
  playedAt: string
}

// ─── Dominio: Certificados ───────────────────────────────────────────────────

export interface Certificate {
  id: string
  uniqueCode: string
  enrollmentId: string
  userId: string
  userFullName: string
  language: Language
  level: CEFRLevel | 'final'
  issuedAt: string
  examScore: number
  sectionScores: Record<ExamSection, number>
  studyHours: number
  completedDays: number
}

// ─── Dominio: Ajustes ────────────────────────────────────────────────────────

export type AppearanceMode = 'light' | 'dark' | 'auto'
export type AudioAccent = 'us' | 'uk'
export type PlaybackSpeed = 0.75 | 1 | 1.25
export type SpanishHelpLevel = 'lots' | 'little' | 'none'

export interface UserSettings {
  userId: string
  appearanceMode: AppearanceMode
  audioAccent: AudioAccent
  defaultPlaybackSpeed: PlaybackSpeed
  spanishHelpLevel: SpanishHelpLevel
}
