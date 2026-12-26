import { useEffect, useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  BookOpen, MessageSquare, Languages, PenLine, ListChecks, Users, Info, RefreshCw, Headphones, CheckCircle2,
} from 'lucide-react'
import type { BlockType, ExerciseQuestion, Word } from '../../types'
import { getDay } from '../../services/curriculum'
import {
  getDayTask, getDayWords, getLessonRecord, type LessonBlockContent, type LessonRecord,
} from '../../services/lessons'
import type { GrammarCorrection } from '../../lib/ai/grammar'
import PageHeader from '../../components/layout/PageHeader'
import SkeletonCard from '../../components/ui/SkeletonCard'
import EmptyState from '../../components/ui/EmptyState'
import AudioPlayer from '../../components/ui/AudioPlayer'
import { useEnrollment } from '../../contexts/AuthContext'

// ─── Piezas ───────────────────────────────────────────────────────────────────

function Section({ icon: Icon, title, children }: { icon: React.ComponentType<{ className?: string }>; title: string; children: ReactNode }) {
  return (
    <section className="bg-white rounded-2xl p-4 md:p-5 border border-night/5 shadow-sm">
      <div className="flex items-center gap-2 mb-3">
        <Icon className="w-4 h-4 text-glacier" />
        <h2 className="font-heading font-bold text-night">{title}</h2>
      </div>
      {children}
    </section>
  )
}

function WordList({ words }: { words: Word[] }) {
  return (
    <div className="divide-y divide-night/5">
      {words.map(w => (
        <div key={w.id} className="py-3 first:pt-0 last:pb-0 flex gap-3">
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-night">
              {w.word} <span className="font-normal text-night/50">— {w.translation}</span>
            </p>
            {w.ipa && <p className="text-xs text-night/40">{w.ipa}{w.approximatePronunciation ? ` · ${w.approximatePronunciation}` : ''}</p>}
            {w.exampleSentence && (
              <p className="text-sm text-night/70 mt-1">
                {w.exampleSentence} <span className="text-night/40">({w.exampleTranslation})</span>
              </p>
            )}
          </div>
          <AudioPlayer text={w.word} compact />
        </div>
      ))}
    </div>
  )
}

function answerText(q: ExerciseQuestion): string {
  const a = Array.isArray(q.correctAnswer) ? q.correctAnswer.join(' / ') : q.correctAnswer
  if (q.type === 'true_false') return a === 'true' ? 'Verdadero' : a === 'false' ? 'Falso' : a
  return a
}

function Questions({ questions }: { questions: ExerciseQuestion[] }) {
  return (
    <ol className="space-y-3 list-decimal list-inside">
      {questions.map(q => (
        <li key={q.id} className="text-sm text-night/80">
          <span>{q.prompt}</span>
          <p className="ml-5 mt-1 text-green-700">
            <CheckCircle2 className="w-3.5 h-3.5 inline -mt-0.5 mr-1" />
            {answerText(q)}
          </p>
          {q.explanation && <p className="ml-5 text-xs text-night/50">{q.explanation}</p>}
        </li>
      ))}
    </ol>
  )
}

function Correction({ correction }: { correction: GrammarCorrection }) {
  return (
    <div className="mt-3 space-y-2">
      <p className="text-sm">
        <span className="font-semibold text-glacier">{correction.score}/100</span>
        <span className="text-night/60"> · {correction.overallFeedback}</span>
      </p>
      {correction.errors.map((e, i) => (
        <div key={i} className="text-sm bg-snow rounded-xl px-3 py-2">
          <span className="line-through text-red-500">{e.original}</span>
          <span className="text-night/40"> → </span>
          <span className="text-green-700 font-medium">{e.correction}</span>
          <p className="text-xs text-night/50 mt-0.5">{e.explanation}</p>
        </div>
      ))}
      {correction.correctedText && (
        <div className="bg-green-50 rounded-xl px-3 py-2">
          <p className="text-xs font-semibold text-green-700 uppercase tracking-wide mb-1">Versión corregida</p>
          <p className="text-sm text-green-800 whitespace-pre-line">{correction.correctedText}</p>
        </div>
      )}
    </div>
  )
}

const ICONS: Partial<Record<BlockType, React.ComponentType<{ className?: string }>>> = {
  input: Headphones, vocabulary: BookOpen, phrasal_verbs: BookOpen, grammar: Languages,
  practice: ListChecks, simulation: Users, writing: PenLine, evaluation: ListChecks,
}

function BlockView({ type, title, c, record }: { type: BlockType; title: string; c: LessonBlockContent; record: LessonRecord }) {
  const icon = ICONS[type] ?? Info
  switch (type) {
    case 'input':
      return c.text ? (
        <Section icon={icon} title={title}>
          <div className="mb-3"><AudioPlayer text={c.text} label="Escuchar" /></div>
          <p className="text-night/80 leading-relaxed whitespace-pre-line">{c.text}</p>
        </Section>
      ) : null
    case 'vocabulary':
    case 'phrasal_verbs':
      return c.words?.length ? <Section icon={icon} title={title}><WordList words={c.words} /></Section> : null
    case 'grammar':
      return c.explanation ? (
        <Section icon={icon} title={title}>
          {c.discoveryQuestion && <p className="text-sm text-night/60 italic mb-2">{c.discoveryQuestion}</p>}
          <p className="text-night/80 text-sm leading-relaxed whitespace-pre-line">{c.explanation}</p>
          {c.structure?.length ? (
            <div className="mt-3 space-y-1.5">
              {c.structure.map((st, i) => (
                <p key={i} className="text-sm">
                  <span className="text-night/50 text-xs font-semibold">{st.label}: </span>
                  <span className="font-mono text-night">{st.pattern}</span>
                  {st.example && <span className="text-night/60 italic"> → {st.example}</span>}
                </p>
              ))}
            </div>
          ) : null}
          {c.commonMistakes?.length ? (
            <div className="mt-3 space-y-1.5">
              {c.commonMistakes.map((m, i) => (
                <p key={i} className="text-sm">
                  <span className="text-red-500 line-through">{m.wrong}</span>
                  <span className="text-green-700 font-semibold"> → {m.right}</span>
                  <span className="block text-xs text-night/50">{m.why}</span>
                </p>
              ))}
            </div>
          ) : null}
          {c.examples?.length ? (
            <ul className="mt-3 space-y-1.5">
              {c.examples.map((ex, i) => (
                <li key={i} className="text-sm bg-glacier/5 rounded-xl px-3 py-2">
                  <span className="text-night font-medium">{ex.sentence}</span>
                  <span className="text-night/45"> — {ex.translation}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </Section>
      ) : null
    case 'practice':
      return c.exercises?.length ? <Section icon={icon} title={title}><Questions questions={c.exercises} /></Section> : null
    case 'evaluation':
      return c.questions?.length ? <Section icon={icon} title={title}><Questions questions={c.questions} /></Section> : null
    case 'simulation': {
      const sim = record.studentWork.simulation
      const lines = sim?.messages ?? (c.turns ?? []).filter(t => t.speaker === 'character')
      if (!lines.length) return null
      return (
        <Section icon={icon} title={title}>
          {c.character && <p className="text-xs text-night/45 mb-2">{c.character}{c.characterRole ? ` · ${c.characterRole}` : ''}</p>}
          <div className="space-y-2">
            {lines.map((m, i) => (
              <div key={i} className={`flex ${m.speaker === 'student' ? 'justify-end' : ''}`}>
                <p className={`text-sm rounded-2xl px-3 py-2 max-w-[85%] ${m.speaker === 'student' ? 'bg-glacier text-white' : 'bg-snow text-night/80'}`}>{m.text}</p>
              </div>
            ))}
          </div>
          {sim && <Correction correction={sim.correction} />}
        </Section>
      )
    }
    case 'writing': {
      const w = record.studentWork.writing
      if (!c.writingPrompt && !w) return null
      return (
        <Section icon={icon} title={title}>
          {c.writingPrompt && <p className="text-sm text-night/70 mb-2">{c.writingPrompt}</p>}
          {w ? (
            <>
              <p className="text-xs font-semibold text-night/40 uppercase tracking-wide mb-1">Lo que escribiste</p>
              <p className="text-sm text-night/80 bg-snow rounded-xl px-3 py-2 whitespace-pre-line">{w.text}</p>
              <Correction correction={w.correction} />
            </>
          ) : (
            <p className="text-xs text-night/40">Tu texto de esta clase no quedó guardado.</p>
          )}
        </Section>
      )
    }
    default:
      return null
  }
}

// ─── Página ───────────────────────────────────────────────────────────────────

type Task = Awaited<ReturnType<typeof getDayTask>>

export default function HistorialDiaPage() {
  const { dayId = '' } = useParams<{ dayId: string }>()
  const { id: enrollmentId } = useEnrollment()
  const day = getDay(dayId)
  const [data, setData] = useState<{ record: LessonRecord | null; words: Word[]; task: Task } | null>(null)

  useEffect(() => {
    if (!day) return
    Promise.all([
      getLessonRecord(enrollmentId, dayId).catch(() => null),
      getDayWords(enrollmentId, day.moduleId, day.dayNumber).catch(() => []),
      getDayTask(enrollmentId, dayId).catch(() => null),
    ]).then(([record, words, task]) => setData({ record, words, task }))
  }, [enrollmentId, dayId]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!day) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-6">
        <EmptyState icon={BookOpen} title="Clase no encontrada" description="Esta clase no existe." />
      </div>
    )
  }

  const level = day.moduleId.replace('mod-', '')
  const record = data?.record
  const hasContent = !!record && record.content.size > 0

  return (
    <>
      <PageHeader
        title={day.title}
        subtitle={`${level.toUpperCase()} · ${day.isReviewDay ? 'Repaso' : `Día ${day.dayNumber}`}`}
        backTo="/historial"
        backLabel="Historial"
      />
      <div className="max-w-3xl mx-auto px-4 md:px-6 py-6 pb-24 space-y-4">
        <div className="bg-glacier/5 border border-glacier/15 rounded-2xl px-4 py-3 text-sm text-night/70">
          <span className="font-semibold text-glacier">Tema: </span>{day.topic}
          <br />
          <span className="font-semibold text-glacier">Gramática: </span>{day.grammarFocus}
        </div>

        {data === null ? (
          <>
            <SkeletonCard lines={4} />
            <SkeletonCard lines={4} />
          </>
        ) : (
          <>
            {!hasContent && (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-sm text-amber-800 flex gap-3">
                <Info className="w-5 h-5 shrink-0 mt-0.5" />
                <div>
                  <p>
                    Esta clase la tomaste antes de que existiera el historial, así que solo se guardaron tus palabras y tu tarea.
                    Si quieres verla completa otra vez, puedes repasarla: desde ahora queda guardada.
                  </p>
                  <Link
                    to={`/clase/${level}/${day.dayNumber}`}
                    className="inline-flex items-center gap-1.5 mt-2 font-semibold text-amber-900 hover:underline"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> Repasar la clase
                  </Link>
                </div>
              </div>
            )}

            {hasContent
              ? day.blocks.map((b, i) => {
                  const c = record.content.get(i)
                  return c ? <BlockView key={b.id} type={b.type} title={b.title} c={c} record={record} /> : null
                })
              : data.words.length > 0 && (
                  <Section icon={BookOpen} title="Vocabulario del día">
                    <WordList words={data.words} />
                  </Section>
                )}

            {data.task && (
              <Section icon={MessageSquare} title={`Tarea: ${data.task.title}`}>
                {data.task.user_notes ? (
                  <>
                    <p className="text-xs font-semibold text-night/40 uppercase tracking-wide mb-1">Tu respuesta</p>
                    <p className="text-sm text-night/80 bg-snow rounded-xl px-3 py-2">{data.task.user_notes}</p>
                    {data.task.verification_result && (
                      <p className="text-sm text-green-800 bg-green-50 rounded-xl px-3 py-2 mt-2 whitespace-pre-line">{data.task.verification_result}</p>
                    )}
                  </>
                ) : (
                  <Link to="/tareas" className="text-sm text-glacier font-medium hover:underline">Pendiente: ir a mis tareas</Link>
                )}
              </Section>
            )}
          </>
        )}
      </div>
    </>
  )
}
