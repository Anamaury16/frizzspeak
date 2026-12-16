import { runTask, type Level, type TaskInput, type TaskOutput } from './index'

export type GeneratedExam = TaskOutput<'exam'>

export function generateExamContent(level: Level, topics: string[], grammar: string[]): Promise<GeneratedExam> {
  return runTask('exam', { level, topics, grammar })
}

export type ExamFeedback = TaskOutput<'examFeedback'>
export type ExamFeedbackInput = TaskInput<'examFeedback'>

export function explainExamMistakes(input: ExamFeedbackInput): Promise<ExamFeedback> {
  return runTask('examFeedback', input)
}
