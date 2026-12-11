import { runTask, type Level, type SpanishHelp, type TaskOutput } from './index'

export type TaskReview = TaskOutput<'taskReview'>

export function reviewTaskAnswer(input: {
  level: Level
  help: SpanishHelp
  kind: 'song' | 'article'
  title: string
  artist?: string
  question: string
  reference?: string
  answer: string
}): Promise<TaskReview> {
  return runTask('taskReview', input)
}
