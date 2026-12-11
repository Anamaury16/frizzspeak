import { useEffect, useRef, useState } from 'react'
import { MessageCircle, RotateCcw, Send } from 'lucide-react'
import PageHeader from '../../components/layout/PageHeader'
import AudioPlayer from '../../components/ui/AudioPlayer'
import { useAuth, useEnrollment } from '../../contexts/AuthContext'
import { speak } from '../../lib/speech'
import { sendChatMessage } from '../../lib/ai/chat'

interface Message {
  role: 'user' | 'assistant'
  content: string
}

const TOPICS = [
  { label: 'Conocernos', topic: 'getting to know each other', opening: "Hi! I'm happy to talk with you today. What's your name, and where are you from?" },
  { label: 'Mi día', topic: 'daily routine', opening: 'Hello! Tell me about your day. What do you usually do in the morning?' },
  { label: 'En el restaurante', topic: 'ordering food in a restaurant; you are the waiter', opening: 'Good evening and welcome! Here is the menu. What would you like to drink?' },
  { label: 'Entrevista de trabajo', topic: 'a job interview; you are the interviewer', opening: 'Good morning! Thank you for coming. Could you tell me a little about yourself?' },
  { label: 'De viaje', topic: 'travel and vacations', opening: 'Hi there! Do you like to travel? Tell me about a place you want to visit.' },
  { label: 'Tiempo libre', topic: 'hobbies and free time', opening: 'Hey! What do you like to do in your free time?' },
]

// La función de IA acepta 30 mensajes por petición y 2000 caracteres cada uno.
const HISTORY = 20
const MAX_LENGTH = 1000

/** Separa la corrección que el profesor añade al final: "[Corrección: …]". */
function splitCorrection(text: string): { reply: string; correction: string | null } {
  const match = /\[\s*Correcci[oó]n:\s*([\s\S]*?)\]\s*$/i.exec(text)
  if (!match) return { reply: text, correction: null }
  const nothing = /^(no errors?|ninguna?|none|sin errores|n\/a|-)\.?$/i.test(match[1].trim())
  return { reply: text.slice(0, match.index).trim(), correction: nothing ? null : match[1].trim() }
}

export default function ConversacionPage() {
  const { currentLevel } = useEnrollment()
  const { settings } = useAuth()
  const [topic, setTopic] = useState<(typeof TOPICS)[number] | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [failed, setFailed] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)
  const conversation = useRef(0)

  useEffect(() => {
    if (messages.length > 1) endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [messages, sending, failed])

  function start(next: (typeof TOPICS)[number]) {
    setTopic(next)
    setMessages([{ role: 'assistant', content: next.opening }])
  }

  function reset() {
    conversation.current++
    setTopic(null)
    setMessages([])
    setInput('')
    setSending(false)
    setFailed(false)
  }

  async function ask(history: Message[]) {
    if (!topic) return
    const id = conversation.current
    setSending(true)
    setFailed(false)
    try {
      const reply = await sendChatMessage({ level: currentLevel, topic: topic.topic, messages: history.slice(-HISTORY) })
      if (id === conversation.current) {
        setMessages([...history, { role: 'assistant', content: reply }])
        speak(splitCorrection(reply).reply, { accent: settings.audioAccent, rate: settings.defaultPlaybackSpeed, onEnd: () => {} })
      }
    } catch (err) {
      console.error(err)
      if (id === conversation.current) setFailed(true)
    } finally {
      if (id === conversation.current) setSending(false)
    }
  }

  function handleSend(e: React.FormEvent) {
    e.preventDefault()
    const content = input.trim()
    if (!content || sending || failed) return
    const history: Message[] = [...messages, { role: 'user', content }]
    setMessages(history)
    setInput('')
    void ask(history)
  }

  return (
    <>
      <PageHeader title="Conversación" subtitle={topic ? `${topic.label} · Nivel ${currentLevel}` : 'Practica inglés con un profesor de IA'} />
      <div className="max-w-2xl mx-auto px-4 md:px-6 py-6 pb-24">
        {!topic ? (
          <>
            <div className="bg-white rounded-2xl border border-ice p-5 mb-5 flex gap-3">
              <MessageCircle className="w-6 h-6 text-glacier shrink-0" />
              <p className="text-sm text-night/70 leading-relaxed">
                Elige un tema y escribe en inglés. Te responderá según tu nivel y corregirá tus errores. La conversación no se guarda.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {TOPICS.map(t => (
                <button
                  key={t.label}
                  onClick={() => start(t)}
                  className="bg-white rounded-2xl border-2 border-ice p-4 text-left text-sm font-semibold text-night hover:border-glacier/40 transition-colors focus:outline-none focus:ring-2 focus:ring-glacier/50"
                >
                  {t.label}
                </button>
              ))}
            </div>
          </>
        ) : (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-3" aria-live="polite">
              {messages.map((m, i) => {
                const { reply, correction } = m.role === 'assistant' ? splitCorrection(m.content) : { reply: m.content, correction: null }
                return (
                  <div key={i} className={`flex flex-col gap-1.5 max-w-[85%] ${m.role === 'user' ? 'self-end' : 'self-start'}`}>
                    <div className={`rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap break-words ${
                      m.role === 'user' ? 'bg-glacier text-white rounded-tr-none' : 'bg-white border border-ice text-night rounded-tl-none'
                    }`}>
                      {reply}
                    </div>
                    {m.role === 'assistant' && reply && <div><AudioPlayer text={reply} compact /></div>}
                    {correction && (
                      <p className="text-xs bg-amber-50 text-amber-700 rounded-xl px-3 py-2 leading-relaxed">
                        <strong>Corrección:</strong> {correction}
                      </p>
                    )}
                  </div>
                )
              })}
              {sending && <p className="text-sm text-night/40">Escribiendo…</p>}
              {failed && (
                <div className="bg-red-50 text-red-600 rounded-xl px-4 py-3 text-sm flex items-center justify-between gap-3">
                  No llegó la respuesta.
                  <button onClick={() => void ask(messages)} className="font-semibold underline">Reintentar</button>
                </div>
              )}
              <div ref={endRef} />
            </div>

            <form onSubmit={handleSend} className="flex gap-2">
              <input
                value={input}
                onChange={e => setInput(e.target.value)}
                maxLength={MAX_LENGTH}
                placeholder="Escribe en inglés..."
                aria-label="Tu mensaje"
                className="flex-1 min-w-0 px-4 py-3 rounded-xl border border-ice bg-white text-night text-sm focus:outline-none focus:ring-2 focus:ring-glacier/50"
              />
              <button
                type="submit"
                disabled={!input.trim() || sending || failed}
                aria-label="Enviar"
                className="px-4 rounded-xl bg-glacier text-white disabled:opacity-40 hover:bg-glacier/90 transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
            <button onClick={reset} className="self-center flex items-center gap-2 text-sm text-night/50 hover:text-night">
              <RotateCcw className="w-4 h-4" /> Cambiar de tema
            </button>
          </div>
        )}
      </div>
    </>
  )
}
