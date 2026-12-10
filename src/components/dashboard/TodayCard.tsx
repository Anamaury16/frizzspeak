import { ChevronRight } from 'lucide-react'

export default function TodayCard() {
  return (
    <div
      className="rounded-3xl p-8 bg-white border border-transparent
                 shadow-[0_2px_12px_rgba(0,0,0,0.06)]
                 hover:shadow-[0_12px_32px_rgba(0,0,0,0.1)] hover:-translate-y-1
                 transition-all duration-200 cursor-pointer"
    >
      <div className="flex items-center gap-6">
        {/* Contenido izquierdo */}
        <div className="flex-1">
          <span
            className="inline-block text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full mb-3"
            style={{ background: 'rgba(30,136,255,0.10)', color: '#1E88FF' }}
          >
            Vocabulario · Bloque 1
          </span>
          <h2 className="text-lg md:text-xl font-extrabold text-night font-heading mb-1">
            Saludos y presentaciones
          </h2>
          <p className="text-night/50 text-sm mb-6">
            Aprenderás a presentarte, decir tu nombre y preguntar cómo está alguien. Verás expresiones como <span className="italic text-night/70">"Nice to meet you"</span> y <span className="italic text-night/70">"How are you?"</span> en contextos reales.
          </p>
          <button
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-white text-sm font-bold
                       shadow-md hover:shadow-lg hover:opacity-95 active:scale-[0.98] transition-all"
            style={{ background: 'linear-gradient(135deg, #1E88FF, #8B5CF6)' }}
          >
            Continuar clase
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Progreso — centrado verticalmente */}
        <div className="shrink-0 flex flex-col items-center justify-center gap-1 self-stretch">
          <span
            className="text-5xl font-extrabold font-heading leading-none"
            style={{
              background: 'linear-gradient(135deg, #1E88FF, #8B5CF6)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            0%
          </span>
          <span className="text-xs text-night/40 font-medium uppercase tracking-wider">A1</span>
        </div>
      </div>
    </div>
  )
}
