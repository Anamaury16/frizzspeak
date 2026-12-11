import { z } from 'zod'

// Voz natural con Gemini TTS. Devuelve un WAV listo para reproducir.

export const SpeechInputSchema = z.object({
  text: z.string().trim().min(1).max(1500),
  accent: z.enum(['us', 'uk']),
  /** Diálogo con líneas "A: …" / "B: …": se lee con dos voces. */
  dialogue: z.boolean().optional(),
})

export type SpeechInput = z.infer<typeof SpeechInputSchema>

// 2.5 lee a ritmo de conversación y admite dos voces; los modelos más nuevos
// probados alargaban las frases.
const MODEL = Deno.env.get('GEMINI_TTS_MODEL') ?? 'gemini-2.5-flash-preview-tts'
const ACCENTS = { us: 'American', uk: 'British' } as const
const VOICES = { main: 'Aoede', second: 'Puck' }

export class SpeechQuotaError extends Error {}

/** Las líneas de diálogo deben empezar por "A:" o "B:" para asignar voces. */
function isTwoSpeakers(text: string): boolean {
  const lines = text.split('\n').filter(l => l.trim())
  return lines.length > 1 && lines.every(l => /^\s*[AB]:/.test(l)) && lines.some(l => /^\s*B:/.test(l))
}

/** PCM de 16 bits, mono, a WAV. */
function toWav(pcm: Uint8Array, sampleRate: number): Uint8Array<ArrayBuffer> {
  const header = new DataView(new ArrayBuffer(44))
  const ascii = (offset: number, s: string) => [...s].forEach((c, i) => header.setUint8(offset + i, c.charCodeAt(0)))
  ascii(0, 'RIFF'); header.setUint32(4, 36 + pcm.length, true); ascii(8, 'WAVE')
  ascii(12, 'fmt '); header.setUint32(16, 16, true); header.setUint16(20, 1, true); header.setUint16(22, 1, true)
  header.setUint32(24, sampleRate, true); header.setUint32(28, sampleRate * 2, true)
  header.setUint16(32, 2, true); header.setUint16(34, 16, true)
  ascii(36, 'data'); header.setUint32(40, pcm.length, true)
  const wav = new Uint8Array(44 + pcm.length)
  wav.set(new Uint8Array(header.buffer), 0)
  wav.set(pcm, 44)
  return wav
}

export async function synthesize({ text, accent, dialogue }: SpeechInput, signal: AbortSignal): Promise<Uint8Array<ArrayBuffer>> {
  const twoVoices = dialogue === true && isTwoSpeakers(text)
  const style = `Read aloud in a warm, natural ${ACCENTS[accent]} English accent, at a normal conversational pace, like a real person talking`
  const voiceConfig = (voiceName: string) => ({ prebuiltVoiceConfig: { voiceName } })
  const speechConfig = twoVoices
    ? {
        multiSpeakerVoiceConfig: {
          speakerVoiceConfigs: [
            { speaker: 'A', voiceConfig: voiceConfig(VOICES.main) },
            { speaker: 'B', voiceConfig: voiceConfig(VOICES.second) },
          ],
        },
      }
    : { voiceConfig: voiceConfig(VOICES.main) }

  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
    method: 'POST',
    signal,
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': Deno.env.get('GEMINI_API_KEY') ?? '' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: twoVoices ? `${style}. This is a conversation between A and B:\n${text}` : `${style}:\n${text}` }] }],
      generationConfig: { responseModalities: ['AUDIO'], speechConfig },
    }),
  })
  if (res.status === 429) throw new SpeechQuotaError('Cuota de voz agotada')
  if (!res.ok) throw new Error(`Gemini TTS ${res.status}: ${(await res.text()).slice(0, 300)}`)

  const part = (await res.json())?.candidates?.[0]?.content?.parts?.[0]?.inlineData
  if (!part?.data) throw new Error('Gemini TTS no devolvió audio')
  const bytes = Uint8Array.from(atob(part.data), c => c.charCodeAt(0))
  if (String(part.mimeType).includes('wav')) return bytes
  const rate = Number(/rate=(\d+)/.exec(String(part.mimeType))?.[1] ?? 24000)
  return toWav(bytes, rate)
}
