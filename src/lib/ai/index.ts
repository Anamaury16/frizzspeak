import { createGoogleGenerativeAI } from '@ai-sdk/google'
import { createGroq } from '@ai-sdk/groq'

// ── Providers ──────────────────────────────────────────────────────────────────

export const google = createGoogleGenerativeAI({
  apiKey: import.meta.env.VITE_GEMINI_API_KEY,
})

export const groq = createGroq({
  apiKey: import.meta.env.VITE_GROQ_API_KEY,
})

// ── Modelos por tarea ──────────────────────────────────────────────────────────

/** Corrección, generación de flashcards, ejercicios — contexto largo */
export const geminiFlash = google('gemini-1.5-flash')

/** Conversación en tiempo real, feedback instantáneo — ultrarápido */
export const groqLlama = groq('llama-3.3-70b-versatile')

/** Fallback ligero */
export const groqFast = groq('llama-3.1-8b-instant')
