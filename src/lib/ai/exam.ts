import { runTask, type Level, type TaskOutput } from './index'

export type GeneratedExam = TaskOutput<'exam'>

export function generateExamContent(level: Level, topics: string[], grammar: string[]): Promise<GeneratedExam> {
  return runTask('exam', { level, topics, grammar })
}
