import { streamText } from 'ai'
import { groqLlama } from './index'

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

interface ChatOptions {
  level?: string
  language?: string
  topic?: string
  messages: ChatMessage[]
}

export function streamConversation({ level = 'A1', language = 'inglés', topic, messages }: ChatOptions) {
  const systemPrompt = `Eres un profesor de ${language} amigable y paciente que practica conversación con estudiantes de nivel ${level}.

Reglas:
- Responde SIEMPRE en ${language}, pero si el estudiante comete errores, corrígelos brevemente al final de tu respuesta entre corchetes [Corrección: ...]
- Adapta tu vocabulario y gramática al nivel ${level}
- Haz preguntas para mantener la conversación activa
- Sé alentador y positivo
${topic ? `- El tema de hoy es: ${topic}` : ''}
- Respuestas cortas (máx 3-4 oraciones)`

  return streamText({
    model: groqLlama,
    system: systemPrompt,
    messages,
  })
}
