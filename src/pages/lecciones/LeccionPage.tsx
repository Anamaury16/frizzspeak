import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { BookOpen, ChevronRight, Trophy, RotateCcw } from 'lucide-react'
import { getExtraLesson, saveExtraLessonResult, type LessonSection } from '../../services/extraLessons'
import PageHeader from '../../components/layout/PageHeader'
import EmptyState from '../../components/ui/EmptyState'
import AudioPlayer from '../../components/ui/AudioPlayer'
import { ExerciseView } from '../../components/exercises'
import { useAuth, useEnrollment } from '../../contexts/AuthContext'
import { useToast } from '../../contexts/ToastContext'

function SectionCard({ section, n }: { section: LessonSection; n: number }) {
  return (
    <section className="bg-white rounded-2xl p-4 md:p-5 border border-night/5 shadow-sm">
      <h2 className="font-heading font-bold text-night mb-2">
        <span className="text-glacier mr-1.5">{n}.</span>{section.title}
      </h2>
      <div className="space-y-2">
        {section.body.split('\n').filter(Boolean).map((p, i) => (
          <p key={i} className="text-sm text-night/80 leading-relaxed">{p}</p>
        ))}
      </div>

      {section.table && (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            {section.table.head.some(Boolean) && (
              <thead>
                <tr>{section.table.head.map((h, i) => <th key={i} className="text-left font-semibold text-glacier bg-glacier/5 px-3 py-2 border border-ice">{h}</th>)}</tr>
              </thead>
            )}
            <tbody>
              {section.table.rows.map((r, i) => (
                <tr key={i}>{r.map((c, j) => <td key={j} className="px-3 py-2 border border-ice text-night/80 align-top">{c}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {section.examples && section.examples.length > 0 && (
        <div className="mt-3 space-y-2">
          {section.examples.map((ex, i) => (
            <div key={i} className="flex items-start gap-3 bg-snow rounded-xl px-3 py-2.5">
              <div className="flex-1 min-w-0">
                <p className="text-night font-medium text-sm">{ex.en}</p>
                <p className="text-night/50 text-xs italic">{ex.es}</p>
              </div>
              <AudioPlayer text={ex.en.split(' — ')[0]} compact />
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

export default function LeccionPage() {
  const { id = '' } = useParams<{ id: string }>()
  const lesson = getExtraLesson(id)
  const { id: enrollmentId } = useEnrollment()
  const { refreshEnrollment } = useAuth()
  const { showToast } = useToast()
  const [phase, setPhase] = useState<'learn' | 'practice' | 'done'>('learn')
  const [index, setIndex] = useState(0)
  const [answered, setAnswered] = useState<boolean | null>(null)
  const [correct, setCorrect] = useState(0)
  const [round, setRound] = useState(0)

  if (!lesson) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-6">
        <EmptyState icon={BookOpen} title="Lección no encontrada" description="Esta lección no existe." />
      </div>
    )
  }

  const total = lesson.exercises.length
  const score = Math.round((correct / total) * 100)

  async function next() {
    if (index + 1 < total) {
      setIndex(index + 1)
      setAnswered(null)
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    setPhase('done')
    try {
      const xp = await saveExtraLessonResult(enrollmentId, lesson!.id, score)
      if (xp > 0) {
        showToast(`¡Lección completada! +${xp} XP`, 'success')
        await refreshEnrollment()
      }
    } catch (err) {
      console.error(err)
      showToast('No pudimos guardar tu resultado', 'error')
    }
  }

  function restart() {
    setIndex(0)
    setAnswered(null)
    setCorrect(0)
    setRound(r => r + 1)
    setPhase('practice')
  }

  return (
    <>
      <PageHeader title={lesson.title} subtitle={`${lesson.level} · Lección extra`} backTo="/lecciones" backLabel="Lecciones" />
      <div className="max-w-3xl mx-auto px-4 md:px-6 py-6 pb-24 space-y-4">
        {phase === 'learn' && (
          <>
            <div className="bg-glacier/5 border border-glacier/15 rounded-2xl p-4 md:p-5">
              <p className="text-4xl mb-2" aria-hidden="true">{lesson.icon}</p>
              <p className="text-sm text-night/75 leading-relaxed">{lesson.intro}</p>
            </div>

            {lesson.sections.map((s, i) => <SectionCard key={i} section={s} n={i + 1} />)}

            {lesson.mistakes && lesson.mistakes.length > 0 && (
              <section className="bg-white rounded-2xl p-4 md:p-5 border border-night/5 shadow-sm">
                <h2 className="font-heading font-bold text-night mb-3">⚠️ Errores comunes</h2>
                <div className="space-y-3">
                  {lesson.mistakes.map((m, i) => (
                    <div key={i} className="text-sm">
                      <p className="text-red-500 line-through">{m.wrong}</p>
                      <p className="text-green-700 font-semibold">✓ {m.right}</p>
                      <p className="text-night/55 text-xs">{m.why}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            <button
              onClick={() => { setPhase('practice'); window.scrollTo({ top: 0 }) }}
              className="w-full py-3.5 rounded-xl bg-glacier text-white font-semibold hover:bg-glacier/90 transition-colors flex items-center justify-center gap-2"
            >
              Practicar ({total} ejercicios) <ChevronRight className="w-4 h-4" />
            </button>
          </>
        )}

        {phase === 'practice' && (
          <>
            <div className="flex items-center gap-3">
              <div className="flex-1 h-2 rounded-full bg-ice overflow-hidden">
                <div className="h-full bg-glacier transition-all" style={{ width: `${((index + (answered !== null ? 1 : 0)) / total) * 100}%` }} />
              </div>
              <span className="text-xs text-night/50 shrink-0">{index + 1} / {total}</span>
            </div>
            <div className="bg-white rounded-2xl p-4 md:p-5 border border-night/5 shadow-sm">
              <ExerciseView
                key={`${round}-${index}`}
                ex={lesson.exercises[index]}
                onAnswered={ok => { setAnswered(ok); if (ok) setCorrect(c => c + 1) }}
              />
            </div>
            {answered !== null && (
              <button onClick={() => void next()} className="w-full py-3 rounded-xl bg-glacier text-white font-semibold hover:bg-glacier/90 flex items-center justify-center gap-2">
                {index + 1 < total ? 'Siguiente' : 'Ver resultado'} <ChevronRight className="w-4 h-4" />
              </button>
            )}
            <button onClick={() => setPhase('learn')} className="w-full text-sm text-glacier font-medium hover:underline">
              Volver a la explicación
            </button>
          </>
        )}

        {phase === 'done' && (
          <div className="bg-white rounded-2xl p-6 border border-night/5 shadow-sm text-center space-y-3">
            <Trophy className={`w-12 h-12 mx-auto ${score >= 70 ? 'text-amber-400' : 'text-night/20'}`} />
            <p className="font-heading font-black text-4xl text-night">{score}%</p>
            <p className="text-sm text-night/60">
              {correct} de {total} correctas.{' '}
              {score >= 90 ? '¡Dominas este tema! 🎉' : score >= 70 ? '¡Muy bien! Repasa los errores comunes para mejorar.' : 'Vuelve a leer la explicación y repite la práctica.'}
            </p>
            <div className="flex flex-col sm:flex-row gap-2 pt-2">
              <button onClick={() => { setPhase('learn'); window.scrollTo({ top: 0 }) }} className="flex-1 py-3 rounded-xl border border-ice text-night font-semibold text-sm hover:bg-ice">
                Ver la explicación
              </button>
              <button onClick={restart} className="flex-1 py-3 rounded-xl bg-glacier text-white font-semibold text-sm hover:bg-glacier/90 flex items-center justify-center gap-1.5">
                <RotateCcw className="w-4 h-4" /> Repetir práctica
              </button>
            </div>
            <Link to="/lecciones" className="block text-sm text-glacier font-medium hover:underline pt-1">Ver todas las lecciones</Link>
          </div>
        )}
      </div>
    </>
  )
}
