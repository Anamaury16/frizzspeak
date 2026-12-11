import { supabase } from '../supabase'
import type { ChatInput, TaskInput, TaskName, TaskOutput } from '../../../supabase/functions/ai/tasks'

// Las claves de IA viven en la Edge Function `ai`, nunca en el navegador.

async function invoke<T>(task: string, input: unknown): Promise<T> {
  const { data, error } = await supabase.functions.invoke<T>('ai', { body: { task, input } })
  if (error) throw error
  if (data === null) throw new Error('La IA no devolvió contenido')
  return data
}

export function runTask<T extends TaskName>(task: T, input: TaskInput<T>): Promise<TaskOutput<T>> {
  return invoke(task, input)
}

export async function runChat(input: ChatInput): Promise<string> {
  const { text } = await invoke<{ text: string }>('chat', input)
  return text
}

export type { ChatInput, TaskInput, TaskOutput }
export type Level = TaskInput<'input'>['level']
export type LanguageName = TaskInput<'exercises'>['language']
export type SpanishHelp = NonNullable<TaskInput<'grammar'>['help']>
