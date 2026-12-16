import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CheckCircle2, XCircle, Lightbulb, Info, GraduationCap } from 'lucide-react'
import type { ExamSection } from '../../types'
import {
  EXAM_MIN_SECTION_SCORE, getExamAttempt, type ExamAttempt, type ReviewItem, type ReviewSection,
} from '../../services/exam'
import type { GrammarCorrection } from '../../lib/ai/grammar'
import PageHeader from '../../components/layout/PageHeader'
import SkeletonCard from '../../components/ui/SkeletonCard'
import EmptyState from '../../components/ui/EmptyState'
import AudioPlayer from '../../components/ui/AudioPlayer'

const LABELS: Record<ExamSection, { label: string; icon: string; tip: string }> = {
  reading: { label: 'Lectura', icon: '📖', tip: 'Lee textos cortos y responde preguntas sobre los detalles: quién, dónde, cuándo.' },
  listening: { label: 'Escucha', icon: '🎧', tip: 'Escucha los diálogos de tus clases sin leer el texto y luego compruébalo.' },
  grammar: { label: 'Gramática', icon: '📝', tip: 'Repasa la gramática de cada día del módulo en tu Historial.' },
  vocabulary: { label: 'Vocabulario', icon: '🔤', tip: 'Haz tus repasos de palabras en Repaso y juega con las palabras del nivel.' },
  writing: { label: 'Escritura', icon: '✍️', tip: 'Escribe textos cortos y revisa la versión corregida que te da la IA.' },
  simulation: { label: 'Simulación', icon: '💬', tip: 'Practica respuestas completas en la página Conversación.' },
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' })
}

function answerLabel(item: ReviewItem, value: string): string {
  if (item.type === 'true_false') return value === 'true' ? 'Verdadero' : value === 'false' ? 'Falso' : value
  return value
}

function ScoreRow({ id, score }: { id: ExamSection; score: number }) {
  const ok = score >= EXAM_MIN_SECTION_SCORE
  return (
    <div className="flex items-center gap-3 text-sm">
      <span className="w-28 shrink-0 text-night/70">{LABELS[id].icon} {LABELS[id].label}</span>
      <div className="flex-1 h-2 rounded-full bg-ice overflow-hidden">
        <div className={`h-full rounded-full ${ok ? 'bg-glacier' : 'bg-red-400'}`} style={{ width: `${score}%` }} />
      </div>
      <span className={`w-10 text-right font-semibold ${ok ? 'text-night' : 'text-red-500'}`}>{score}%</span>
    </div>
  )
}

function ClosedItem({ item, n }: { item: ReviewItem; n: number }) {
  const ok = item.correct
  return (
    <li className={`rounded-xl border p-3.5 ${ok ? 'border-green-100 bg-green-50/40' : 'border-red-100 bg-red-50/40'}`}>
      <div className="flex gap-2">
        {ok ? <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0 mt-0.5" /> : <XCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />}
        <div className="flex-1 min-w-0 text-sm">
          <p className="text-night font-medium">{n}. {item.prompt}</p>
          {item.options && <p className="text-night/45 text-xs mt-1">Opciones: {item.options.join(' · ')}</p>}
          <p className="mt-2">
            <span className="text-night/50">Tu respuesta: </span>
            <span className={ok ? 'text-green-700 font-semibold' : 'text-red-600 font-semibold line-through decoration-red-300'}>
              {item.studentAnswer ? answerLabel(item, item.studentAnswer) : 'Sin responder'}
            </span>
          </p>
          {!ok && item.correctAnswer && (
            <p>
              <span className="text-night/50">Respuesta correcta: </span>
              <span className="text-green-700 font-semibold">{answerLabel(item, item.correctAnswer)}</span>
            </p>
          )}
          {!ok && item.explanation && (
            <p className="mt-2 text-night/70 bg-white rounded-lg px-3 py-2 flex gap-2">
              <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              <span>{item.explanation}</span>
            </p>
          )}
        </div>
      </div>
    </li>
  )
}

function CorrectionView({ correction }: { correction: GrammarCorrection }) {
  return (
    <div className="mt-3 space-y-2">
      <p className="text-sm text-night/70">{correction.overallFeedback}</p>
      {correction.errors.length > 0 && (
        <div className="space-y-1.5">
          {correction.errors.map((e, i) => (
            <div key={i} className="text-sm bg-snow rounded-xl px-3 py-2">
              <span className="line-through text-red-500">{e.original}</span>
              <span className="text-night/40"> → </span>
              <span className="text-green-700 font-medium">{e.correction}</span>
              <p className="text-xs text-night/50 mt-0.5">{e.explanation}</p>
            </div>
          ))}
        </div>
      )}
      {correction.correctedText && (
        <div className="bg-green-50 rounded-xl px-3 py-2">
          <p className="text-xs font-semibold text-green-700 uppercase tracking-wide mb-1">Versión corregida</p>
          <p className="text-sm text-green-800 whitespace-pre-line">{correction.correctedText}</p>
        </div>
      )}
    </div>
  )
}

function SectionView({ section, score, onlyMistakes }: { section: ReviewSection; score: number; onlyMistakes: boolean }) {
  const meta = LABELS[section.id]
  const open = section.items.some(i => i.type === 'open')
  const items = section.items.map((item, i) => ({ item, n: i + 1 }))
  const shown = open || !onlyMistakes ? items : items.filter(({ item }) => !item.correct)
  if (!open && onlyMistakes && shown.length === 0) return null

  return (
    <section className="bg-white rounded-2xl p-4 md:p-5 border border-night/5 shadow-sm">
      <div className="flex items-center justify-between gap-3 mb-3">
        <h2 className="font-heading font-bold text-night">{meta.icon} {meta.label}</h2>
        <span className={`text-sm font-semibold ${score >= EXAM_MIN_SECTION_SCORE ? 'text-glacier' : 'text-red-500'}`}>{score}%</span>
      </div>

      {section.text && (
        <details className="mb-3 bg-snow rounded-xl px-3 py-2">
          <summary className="text-sm font-medium text-glacier cursor-pointer">
            {section.id === 'listening' ? 'Ver lo que escuchaste' : 'Ver el texto'}
          </summary>
          {section.id === 'listening' && <div className="mt-2"><AudioPlayer text={section.text} label="Escuchar" compact /></div>}
          <p className="text-sm text-night/75 mt-2 whitespace-pre-line leading-relaxed">{section.text}</p>
        </details>
      )}
      {section.intro && <p className="text-sm text-night/60 mb-3">{section.intro}</p>}

      {open ? (
        <>
          <div className="space-y-3">
            {section.items.map(item => (
              <div key={item.id}>
                <p className="text-sm font-medium text-night">{item.prompt}</p>
                <p className="text-sm text-night/80 bg-snow rounded-xl px-3 py-2 mt-1 whitespace-pre-line">
                  {item.studentAnswer || <span className="text-night/40">Sin responder</span>}
                </p>
              </div>
            ))}
          </div>
          {section.correction && <CorrectionView correction={section.correction} />}
        </>
      ) : (
        <ol className="space-y-2.5">
          {shown.map(({ item, n }) => <ClosedItem key={item.id} item={item} n={n} />)}
        </ol>
      )}
    </section>
  )
}

export default function RevisionExamenPage() {
  const { id = '' } = useParams<{ id: string }>()
  const [attempt, setAttempt] = useState<ExamAttempt | null | undefined>(undefined)
  const [onlyMistakes, setOnlyMistakes] = useState(false)

  useEffect(() => {
    getExamAttempt(id).then(setAttempt).catch(err => {
      console.error(err)
      setAttempt(null)
    })
  }, [id])

  if (attempt === undefined) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-6 space-y-4">
        <SkeletonCard lines={4} />
        <SkeletonCard lines={6} />
      </div>
    )
  }
  if (attempt === null) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-6">
        <EmptyState icon={GraduationCap} title="Examen no encontrado" description="Este intento no existe o no es tuyo." />
      </div>
    )
  }

  const sectionIds = Object.keys(LABELS) as ExamSection[]
  const review = attempt.review
  const mistakes = review?.sections.flatMap(s => s.items).filter(i => i.correct === false).length ?? 0
  const weak = sectionIds.filter(s => (attempt.scores[s] ?? 0) < 90).sort((a, b) => attempt.scores[a] - attempt.scores[b])

  return (
    <>
      <PageHeader
        title={`Examen ${attempt.level}`}
        subtitle={formatDate(attempt.completedAt)}
        backTo={`/examen/${attempt.level.toLowerCase()}`}
        backLabel="Examen"
      />
      <div className="max-w-3xl mx-auto px-4 md:px-6 py-6 pb-24 space-y-4">
        <section className="bg-white rounded-2xl p-4 md:p-5 border border-night/5 shadow-sm">
          <div className="flex items-baseline justify-between mb-4">
            <p className="font-heading font-black text-4xl text-night">{attempt.total}%</p>
            <p className={`font-semibold ${attempt.passed ? 'text-green-600' : 'text-red-500'}`}>
              {attempt.passed ? '✅ Aprobado' : '✗ No aprobado'}
            </p>
          </div>
          <div className="space-y-2.5">
            {sectionIds.map(s => <ScoreRow key={s} id={s} score={attempt.scores[s] ?? 0} />)}
          </div>
        </section>

        {review?.feedback && (
          <section className="bg-glacier/5 border border-glacier/15 rounded-2xl p-4 md:p-5">
            <h2 className="font-heading font-bold text-night mb-2">Comentario del profesor</h2>
            <p className="text-sm text-night/75 leading-relaxed">{review.feedback.summary}</p>
            {review.feedback.studyTips.length > 0 && (
              <>
                <p className="text-xs font-semibold text-glacier uppercase tracking-wide mt-3 mb-1.5">Qué repasar</p>
                <ul className="space-y-1 text-sm text-night/75 list-disc list-inside">
                  {review.feedback.studyTips.map((t, i) => <li key={i}>{t}</li>)}
                </ul>
              </>
            )}
          </section>
        )}

        {!review ? (
          <>
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-sm text-amber-800 flex gap-3">
              <Info className="w-5 h-5 shrink-0 mt-0.5" />
              <p>
                Este examen lo presentaste antes de que se guardaran las respuestas, así que solo tenemos la nota de cada
                sección. Desde ahora, en cada examen podrás ver cada pregunta, tu respuesta y la explicación de tus errores.
              </p>
            </div>
            {weak.length > 0 && (
              <section className="bg-white rounded-2xl p-4 md:p-5 border border-night/5 shadow-sm">
                <h2 className="font-heading font-bold text-night mb-3">Dónde puedes mejorar</h2>
                <ul className="space-y-2.5">
                  {weak.map(s => (
                    <li key={s} className="text-sm">
                      <span className="font-semibold text-night">{LABELS[s].icon} {LABELS[s].label} ({attempt.scores[s]}%)</span>
                      <p className="text-night/65">{LABELS[s].tip}</p>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </>
        ) : (
          <>
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <p className="text-sm text-night/60">
                {mistakes === 0 ? 'No tuviste errores en las preguntas cerradas. 🎉' : `Tuviste ${mistakes} ${mistakes === 1 ? 'error' : 'errores'} en las preguntas cerradas.`}
              </p>
              {mistakes > 0 && (
                <label className="flex items-center gap-2 text-sm text-night/70 cursor-pointer">
                  <input type="checkbox" checked={onlyMistakes} onChange={e => setOnlyMistakes(e.target.checked)} className="accent-glacier" />
                  Ver solo mis errores
                </label>
              )}
            </div>
            {review.sections.map(s => (
              <SectionView key={s.id} section={s} score={attempt.scores[s.id] ?? 0} onlyMistakes={onlyMistakes} />
            ))}
          </>
        )}

        <Link to="/historial" className="block text-center text-sm text-glacier font-medium hover:underline">
          Ver mi historial de clases
        </Link>
      </div>
    </>
  )
}
