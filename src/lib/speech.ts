import type { AudioAccent } from '../types'

// Audio con las voces del navegador (Web Speech API): sin costo ni archivos.

export const speechSupported = typeof window !== 'undefined' && 'speechSynthesis' in window

const LOCALES: Record<AudioAccent, string> = { us: 'en-US', uk: 'en-GB' }

// La lista de voces llega de forma asíncrona: pedirla pronto la deja lista.
if (speechSupported) window.speechSynthesis.getVoices()

function voicesFor(accent: AudioAccent): SpeechSynthesisVoice[] {
  const voices = window.speechSynthesis.getVoices()
  const lang = (v: SpeechSynthesisVoice) => v.lang.replace('_', '-')
  const exact = voices.filter(v => lang(v) === LOCALES[accent])
  return exact.length > 0 ? exact : voices.filter(v => lang(v).startsWith('en'))
}

interface Line {
  text: string
  speaker: 0 | 1
}

/** Separa un diálogo "A: … / B: …" en líneas, sin leer en voz alta las letras. */
function toLines(text: string): Line[] {
  return text
    .split('\n')
    .flatMap(line => {
      const match = /^\s*([AB]):\s*(.*)$/.exec(line)
      const speaker = match?.[1] === 'B' ? 1 : 0
      // Por frases: Chrome corta las lecturas de más de unos 15 segundos.
      const sentences = (match?.[2] ?? line).match(/[^.!?]+[.!?]*/g) ?? []
      return sentences.map((s): Line => ({ text: s.trim(), speaker }))
    })
    .filter(l => /[a-z0-9]/i.test(l.text))
}

interface SpeakOptions {
  accent: AudioAccent
  rate: number
  onEnd: () => void
}

let stopCurrent: (() => void) | null = null

/** Lee un texto en inglés. Devuelve una función para detenerlo. */
export function speak(text: string, { accent, rate, onEnd }: SpeakOptions): () => void {
  stopCurrent?.()
  const lines = speechSupported ? toLines(text) : []
  const synth = window.speechSynthesis
  let finished = false

  function finish() {
    if (finished) return
    finished = true
    if (stopCurrent === stop) stopCurrent = null
    onEnd()
  }
  function stop() {
    if (finished) return
    finish()
    synth.cancel()
  }

  if (lines.length === 0) {
    finish()
    return stop
  }

  stopCurrent = stop
  const voices = voicesFor(accent)
  lines.forEach((line, i) => {
    const utterance = new SpeechSynthesisUtterance(line.text)
    utterance.lang = LOCALES[accent]
    utterance.rate = rate
    const voice = voices[line.speaker] ?? voices[0]
    if (voice) utterance.voice = voice
    if (line.speaker === 1 && voices.length < 2) utterance.pitch = 0.75
    if (i === lines.length - 1) utterance.onend = finish
    utterance.onerror = finish
    synth.speak(utterance)
  })
  return stop
}
