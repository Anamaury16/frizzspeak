import type { AudioAccent } from '../types'
import { supabase } from './supabase'

// Audio de la app. Las frases y diálogos usan una voz neuronal (Gemini, desde la
// función `ai`); las palabras sueltas y cualquier fallo usan la del navegador,
// que responde al instante.

export const speechSupported =
  typeof window !== 'undefined' && ('speechSynthesis' in window || 'Audio' in window)

const LOCALES: Record<AudioAccent, string> = { us: 'en-US', uk: 'en-GB' }

/** Por debajo de esto el audio del navegador basta y es inmediato. */
const NATURAL_MIN_WORDS = 3
/** Tras agotar la cuota gratuita, no se reintenta enseguida. */
const NATURAL_PAUSE_MS = 2 * 60_000
let naturalPausedUntil = 0

// ─── Voz natural ──────────────────────────────────────────────────────────────

const CACHE = 'frizzspeak-voz-v1'
const memory = new Map<string, Promise<Blob>>()

function cacheKey(text: string, accent: AudioAccent): string {
  return `https://voz.frizzspeak.local/${accent}/${encodeURIComponent(text)}`
}

/** Pide el audio una sola vez: queda guardado en el navegador para las siguientes. */
function naturalAudio(text: string, accent: AudioAccent, dialogue: boolean): Promise<Blob> {
  const key = cacheKey(text, accent)
  const pending = memory.get(key)
  if (pending) return pending

  const request = (async () => {
    const cache = 'caches' in window ? await caches.open(CACHE).catch(() => null) : null
    const cached = await cache?.match(key)
    if (cached) return cached.blob()

    const { data, error } = await supabase.functions.invoke<Blob>('ai', {
      body: { task: 'speech', input: { text, accent, dialogue } },
    })
    if (error || !(data instanceof Blob)) throw error ?? new Error('La voz no devolvió audio')
    const audio = new Blob([data], { type: 'audio/wav' })
    await cache?.put(key, new Response(audio)).catch(() => {})
    return audio
  })()

  memory.set(key, request)
  request.catch(() => memory.delete(key))
  return request
}

// ─── Voz del navegador ────────────────────────────────────────────────────────

// La lista de voces llega de forma asíncrona: pedirla pronto la deja lista.
if ('speechSynthesis' in window) window.speechSynthesis.getVoices()

/** Las voces "Natural"/"Online" (Edge) y las de Google suenan mucho menos robóticas. */
function rankVoice(v: SpeechSynthesisVoice): number {
  if (/natural|neural/i.test(v.name)) return 0
  if (/online/i.test(v.name)) return 1
  if (/google/i.test(v.name)) return 2
  if (/samantha|daniel|karen|serena|premium|enhanced/i.test(v.name)) return 3
  return v.localService ? 5 : 4
}

function voicesFor(accent: AudioAccent): SpeechSynthesisVoice[] {
  const lang = (v: SpeechSynthesisVoice) => v.lang.replace('_', '-')
  const all = window.speechSynthesis.getVoices()
  const exact = all.filter(v => lang(v) === LOCALES[accent])
  return (exact.length > 0 ? exact : all.filter(v => lang(v).startsWith('en'))).sort((a, b) => rankVoice(a) - rankVoice(b))
}

interface Line {
  text: string
  speaker: 0 | 1
}

/** Diálogo "A: … / B: …" en líneas sin las letras, en trozos de pocas frases. */
function toLines(text: string): Line[] {
  return text.split('\n').flatMap(raw => {
    const match = /^\s*([AB]):\s*(.*)$/.exec(raw)
    const speaker = match?.[1] === 'B' ? 1 : 0
    // Chrome corta lecturas largas; se agrupan frases hasta unos 200 caracteres,
    // sin partir cada oración (eso añadía pausas y sonaba entrecortado).
    const chunks: string[] = []
    for (const sentence of (match?.[2] ?? raw).match(/[^.!?]+[.!?]*/g) ?? []) {
      const last = chunks.length - 1
      if (last >= 0 && chunks[last].length + sentence.length < 200) chunks[last] += sentence
      else chunks.push(sentence)
    }
    return chunks.map((c): Line => ({ text: c.trim(), speaker })).filter(l => /[a-z0-9]/i.test(l.text))
  })
}

function browserSpeak(text: string, accent: AudioAccent, rate: number, onEnd: () => void): () => void {
  if (!('speechSynthesis' in window)) {
    onEnd()
    return () => {}
  }
  const synth = window.speechSynthesis
  const lines = toLines(text)
  const voices = voicesFor(accent)
  if (lines.length === 0) {
    onEnd()
    return () => {}
  }
  lines.forEach((line, i) => {
    const utterance = new SpeechSynthesisUtterance(line.text)
    utterance.lang = LOCALES[accent]
    utterance.rate = rate
    const voice = voices[line.speaker] ?? voices[0]
    if (voice) utterance.voice = voice
    if (line.speaker === 1 && voices.length < 2) utterance.pitch = 0.8
    if (i === lines.length - 1) utterance.onend = onEnd
    utterance.onerror = onEnd
    synth.speak(utterance)
  })
  return () => synth.cancel()
}

// ─── API ──────────────────────────────────────────────────────────────────────

interface SpeakOptions {
  accent: AudioAccent
  rate: number
  /** El audio empezó a sonar (la voz natural tarda unos segundos la primera vez). */
  onStart?: () => void
  onEnd: () => void
}

let stopCurrent: (() => void) | null = null

/** Lee un texto en inglés. Devuelve una función para detenerlo. */
export function speak(text: string, { accent, rate, onStart, onEnd }: SpeakOptions): () => void {
  stopCurrent?.()
  let finished = false
  let stopPlayback = () => {}

  function finish() {
    if (finished) return
    finished = true
    if (stopCurrent === stop) stopCurrent = null
    onEnd()
  }
  function stop() {
    if (finished) return
    stopPlayback()
    finish()
  }
  stopCurrent = stop

  const fallback = () => {
    if (finished) return
    onStart?.()
    stopPlayback = browserSpeak(text, accent, rate, finish)
  }

  const words = text.trim().split(/\s+/).length
  if (words < NATURAL_MIN_WORDS || Date.now() < naturalPausedUntil || !('Audio' in window)) {
    fallback()
    return stop
  }

  naturalAudio(text, accent, /^\s*A:/m.test(text) && /^\s*B:/m.test(text))
    .then(blob => {
      if (finished) return
      const url = URL.createObjectURL(blob)
      const audio = new Audio(url)
      audio.playbackRate = rate
      const done = () => {
        URL.revokeObjectURL(url)
        finish()
      }
      audio.onended = done
      audio.onerror = done
      stopPlayback = () => {
        audio.pause()
        URL.revokeObjectURL(url)
      }
      return audio.play().then(() => onStart?.())
    })
    .catch(err => {
      console.warn('Voz natural no disponible, se usa la del navegador:', err)
      if ((err as { context?: Response }).context?.status === 429) naturalPausedUntil = Date.now() + NATURAL_PAUSE_MS
      fallback()
    })
  return stop
}
