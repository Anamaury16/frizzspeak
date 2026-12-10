import { Lightbulb, RefreshCw } from 'lucide-react'
import { useState } from 'react'

const tips = [
  {
    category: 'Pronunciación',
    tip: 'Escucha podcasts en inglés mientras haces otra cosa. Tu oído se entrena aunque no estés prestando atención activa.',
    example: '"Listen first, speak later."',
  },
  {
    category: 'Vocabulario',
    tip: 'Aprende palabras en contexto, no sueltas. Memorizar una frase completa es más efectivo que memorizar una palabra aislada.',
    example: '"I\'m looking forward to it" — no solo "forward".',
  },
  {
    category: 'Gramática',
    tip: 'No memorices reglas, imítalas. Lee frases correctas repetidamente hasta que suenen naturales en tu cabeza.',
    example: '"She has been studying for 2 hours."',
  },
  {
    category: 'Escritura',
    tip: 'Escribe un diario en inglés. Aunque sean 3 oraciones al día, en un mes notarás un cambio enorme en tu fluidez escrita.',
    example: '"Today I learned... / I feel... / Tomorrow I want to..."',
  },
  {
    category: 'Conversación',
    tip: 'Habla solo en inglés durante 5 minutos al día. Describe lo que ves, piensas o haces. Nadie te escucha, no hay presión.',
    example: '"I\'m making coffee. It smells amazing."',
  },
  {
    category: 'Phrasal Verbs',
    tip: 'Aprende los 10 phrasal verbs más comunes primero: give up, turn on, look for, find out, come up with… Los usarás a diario.',
    example: '"Don\'t give up — you\'re doing great!"',
  },
]

export default function TipCard() {
  const [index, setIndex] = useState(() => Math.floor(Math.random() * tips.length))
  const tip = tips[index]

  function next() {
    setIndex(i => (i + 1) % tips.length)
  }

  return (
    <div
      className="rounded-3xl p-8 flex flex-col justify-between min-h-[220px]
                 shadow-[0_2px_12px_rgba(0,0,0,0.06)]
                 hover:shadow-[0_12px_32px_rgba(0,0,0,0.12)] hover:-translate-y-1
                 transition-all duration-200 relative overflow-hidden"
      style={{ background: 'linear-gradient(135deg, #0B1E4D 0%, #1E88FF 50%, #8B5CF6 100%)' }}
    >
      {/* Orbe decorativo */}
      <div
        className="absolute -top-10 -right-10 w-48 h-48 rounded-full opacity-20 pointer-events-none"
        style={{ background: 'radial-gradient(circle, #22D3EE, transparent 70%)' }}
      />
      <div
        className="absolute -bottom-8 left-1/4 w-36 h-36 rounded-full opacity-15 pointer-events-none"
        style={{ background: 'radial-gradient(circle, #EC4899, transparent 70%)' }}
      />

      {/* Contenido */}
      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-7 h-7 rounded-lg bg-white/15 flex items-center justify-center">
            <Lightbulb className="w-4 h-4 text-white" />
          </div>
          <span className="text-white/60 text-xs font-semibold uppercase tracking-wider">
            Tip del día · {tip.category}
          </span>
        </div>

        <p className="text-white text-base font-medium leading-relaxed mb-4">
          {tip.tip}
        </p>

        <p className="text-white/50 text-sm italic">
          {tip.example}
        </p>
      </div>

      {/* Botón siguiente tip */}
      <div className="relative z-10 mt-6 flex justify-end">
        <button
          onClick={next}
          className="flex items-center gap-1.5 text-white/60 hover:text-white text-xs font-medium transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Otro tip
        </button>
      </div>
    </div>
  )
}
