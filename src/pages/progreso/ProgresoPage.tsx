import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from 'recharts'
import { Calendar, TrendingUp, Clock, BookOpen, AlertTriangle, ArrowRight } from 'lucide-react'
import SkeletonCard from '../../components/ui/SkeletonCard'
import {
  getEnrollmentStats,
  getSkills,
  getStudySessions,
  getErrorPatterns,
  getQuizHistory,
  getModuleProgress,
  expectedDay as plannedDay,
  MODE_LABELS,
} from '../../services/progress'
import { moduleIdFor } from '../../services/curriculum'
import { localDate } from '../../lib/dates'
import type { EnrollmentStats, SkillProgress, StudySession, ErrorPattern } from '../../types'
import PageHeader from '../../components/layout/PageHeader'
import { useEnrollment } from '../../contexts/AuthContext'

const TODAY = localDate()

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString('es-CO', { month: 'short', day: 'numeric' })
}

function formatFullDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString('es-CO', { year: 'numeric', month: 'short', day: 'numeric' })
}


const SKILL_COLORS: Record<string, string> = {
  reading: '#1E88FF',
  listening: '#38BDF8',
  grammar: '#8B5CF6',
  vocabulary: '#22D3EE',
  writing: '#EC4899',
}

export default function ProgresoPage() {
  const navigate = useNavigate()
  const enrollment = useEnrollment()

  const [stats, setStats] = useState<EnrollmentStats | null>(null)
  const [skills, setSkills] = useState<SkillProgress[]>([])
  const [sessions, setSessions] = useState<StudySession[]>([])
  const [errors, setErrors] = useState<ErrorPattern[]>([])
  const [quizHistory, setQuizHistory] = useState<
    { date: string; dayTitle: string; score: number; passed: boolean; attempts: number }[]
  >([])
  const [levelStart, setLevelStart] = useState(enrollment.startedAt)
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let cancelled = false
    Promise.all([
      getEnrollmentStats(enrollment.id),
      getSkills(enrollment.id),
      getStudySessions(enrollment.id, 7),
      getErrorPatterns(enrollment.id),
      getQuizHistory(enrollment.id),
      getModuleProgress(enrollment, moduleIdFor(enrollment.currentLevel)),
    ]).then(([s, sk, ss, ep, qh, mod]) => {
      if (cancelled) return
      setStats(s)
      setSkills(sk)
      setSessions(ss)
      setErrors(ep)
      setQuizHistory(qh)
      setLevelStart(mod?.unlockedAt ?? enrollment.startedAt)
    }).catch(err => {
      console.error(err)
      if (!cancelled) setFailed(true)
    }).finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [enrollment])

  const expectedDay = plannedDay(levelStart, enrollment.studyMode)

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 md:px-6 py-6 pb-24 space-y-4">
        <div className="h-8 w-40 bg-night/10 rounded-lg animate-pulse mb-2" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[...Array(4)].map((_, i) => <SkeletonCard key={i} lines={2} />)}
        </div>
        <SkeletonCard lines={5} />
        <SkeletonCard lines={4} />
        <SkeletonCard lines={3} />
      </div>
    )
  }

  return (
    <>
    <PageHeader title="Mi progreso" />
    <div className="max-w-6xl mx-auto px-4 md:px-6 py-6 pb-24 space-y-5">

      {failed && (
        <p className="text-sm text-error bg-error/10 rounded-2xl p-4">
          No pudimos cargar tu progreso. Revisa tu conexión y recarga la página.
        </p>
      )}

      {/* ── Stats row ──────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          {
            icon: <Calendar className="w-5 h-5 text-glacier" />,
            value: stats?.completedDays ?? 0,
            label: 'Días completados',
          },
          {
            icon: <TrendingUp className="w-5 h-5 text-glacier" />,
            value: stats?.currentStreak ?? 0,
            label: 'Racha actual',
          },
          {
            icon: <Clock className="w-5 h-5 text-glacier" />,
            value: `${stats?.totalStudyMinutes ?? 0} min`,
            label: 'Estudio total',
          },
          {
            icon: <BookOpen className="w-5 h-5 text-glacier" />,
            value: stats?.totalXP ?? 0,
            label: 'XP ganados',
          },
        ].map((item, i) => (
          <div
            key={i}
            className="bg-white rounded-2xl p-4 flex flex-col gap-2 border border-ice shadow-sm"
          >
            <div className="flex items-center gap-2">{item.icon}</div>
            <p className="text-gradient-glacier font-heading text-2xl font-bold leading-none">
              {item.value}
            </p>
            <p className="text-night/50 text-xs leading-tight">{item.label}</p>
          </div>
        ))}
      </div>

      {/* ── Habilidades + Tiempo side by side ──────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        <div className="bg-white rounded-2xl p-5 border border-ice shadow-sm">
          <h2 className="font-heading text-base font-bold text-night mb-4">Mis habilidades</h2>
          {skills.length === 0 && (
            <p className="text-night/40 text-sm text-center py-6">
              Verás tus habilidades cuando presentes tu primer examen de nivel.
            </p>
          )}
          <div className="flex flex-col gap-3">
            {skills.map((s) => (
              <div key={s.skill}>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm text-night/70">{s.label}</span>
                  <span className="text-xs font-semibold text-night/60">{s.score}%</span>
                </div>
                <div className="h-2.5 bg-ice rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${s.score}%`,
                      background: SKILL_COLORS[s.skill] ?? '#1E88FF',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Tiempo de estudio ──────────────────────────────────────── */}
        <div className="bg-white rounded-2xl p-5 border border-ice shadow-sm">
        <h2 className="font-heading text-base font-bold text-night mb-4">
          Tiempo de estudio — Últimos 7 días
        </h2>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={sessions} barSize={28}>
            <XAxis
              dataKey="date"
              tick={{ fontSize: 11, fill: '#64748b' }}
              tickFormatter={formatDate}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 11, fill: '#64748b' }}
              unit=" min"
              axisLine={false}
              tickLine={false}
              width={52}
            />
            <Tooltip
              formatter={(v) => [`${v} min`, 'Tiempo']}
              labelFormatter={(l) => formatFullDate(String(l))}
              contentStyle={{
                borderRadius: 12,
                border: '1px solid #e2e8f0',
                fontSize: 12,
              }}
            />
            <Bar dataKey="minutes" radius={[4, 4, 0, 0]}>
              {sessions.map((s) => (
                <Cell
                  key={s.date}
                  fill={s.date === TODAY ? 'url(#barGradient)' : '#1E88FF'}
                  fillOpacity={s.date === TODAY ? 1 : 0.75}
                />
              ))}
            </Bar>
            <defs>
              <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#8B5CF6" />
                <stop offset="100%" stopColor="#1E88FF" />
              </linearGradient>
            </defs>
          </BarChart>
        </ResponsiveContainer>
        </div>

      </div>{/* end 2-col grid */}

      {/* ── Historial de quizzes ───────────────────────────────────── */}
      <div className="bg-white rounded-2xl p-5 border border-ice shadow-sm">
        <h2 className="font-heading text-base font-bold text-night mb-4">
          Historial de quizzes
        </h2>
        {quizHistory.length === 0 ? (
          <p className="text-night/40 text-sm text-center py-6">
            Aún no has completado ningún quiz.
          </p>
        ) : (
          <div className="overflow-x-auto -mx-1">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-night/40 text-xs uppercase tracking-wide border-b border-ice">
                  <th className="pb-2 pr-3 font-semibold">Fecha</th>
                  <th className="pb-2 pr-3 font-semibold hidden sm:table-cell">Día</th>
                  <th className="pb-2 pr-3 font-semibold">Nota</th>
                  <th className="pb-2 pr-3 font-semibold">Estado</th>
                  <th className="pb-2 font-semibold">Intento</th>
                </tr>
              </thead>
              <tbody>
                {quizHistory.map((q, i) => (
                  <tr
                    key={i}
                    className="border-b border-ice last:border-0 hover:bg-ice/40 transition-colors"
                  >
                    <td className="py-2.5 pr-3 text-night/60 whitespace-nowrap">
                      {formatFullDate(q.date)}
                    </td>
                    <td className="py-2.5 pr-3 text-night/70 hidden sm:table-cell">
                      <span className="line-clamp-1">{q.dayTitle}</span>
                    </td>
                    <td className="py-2.5 pr-3 font-semibold text-night">{q.score}%</td>
                    <td className="py-2.5 pr-3">
                      {q.passed ? (
                        <span className="inline-flex items-center gap-1 text-[#22C55E] font-semibold">
                          <span>✓</span>
                          <span className="hidden sm:inline">Aprobado</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-red-500 font-semibold">
                          <span>✗</span>
                          <span className="hidden sm:inline">Reprobado</span>
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 text-night/50 text-center">{q.attempts}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Errores frecuentes ─────────────────────────────────────── */}
      <div className="bg-white rounded-2xl p-5 border border-ice shadow-sm">
        <h2 className="font-heading text-base font-bold text-night mb-4">
          Mis errores frecuentes
        </h2>
        {errors.length === 0 ? (
          <p className="text-night/40 text-sm text-center py-6">
            Sin errores registrados todavía. ¡Sigue adelante!
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            {errors.map((err, i) => (
              <div
                key={i}
                className="border border-ice rounded-xl p-4 hover:border-glacier/30 transition-colors"
              >
                <div className="flex items-start gap-3">
                  <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-red-50 shrink-0">
                    <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <p className="text-sm font-semibold text-night">{err.type}</p>
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded-full bg-red-50 text-red-500 text-xs font-bold">
                        {err.count}x
                      </span>
                    </div>
                    <p className="text-xs text-night/50 mb-3 italic">{err.example}</p>
                    <button
                      onClick={() => {
                        const [, level, day] = err.dayId.split('-')
                        navigate(`/ruta/${level}/dia/${day}`)
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-glacier hover:text-glacier/80 transition-colors focus:outline-none focus:ring-2 focus:ring-glacier/50 rounded-lg px-1 -ml-1"
                    >
                      Repasar este día
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Comparación con el plan ────────────────────────────────── */}
        <div className="bg-white rounded-2xl p-5 border border-ice shadow-sm">
          <h2 className="font-heading text-base font-bold text-night mb-4">
            Comparación con tu plan
          </h2>
          <div className="flex items-center gap-3 mb-4">
            <span className="text-sm text-night/60">Modalidad:</span>
            <span className="text-sm font-semibold text-night">
              {MODE_LABELS[enrollment.studyMode]} · {enrollment.currentLevel}
            </span>
          </div>
          <p className="text-sm text-night/70 mb-3">
            Deberías ir en el día{' '}
            <span className="font-semibold text-night">{expectedDay}</span>
            {' · '}Vas en el día{' '}
            <span className="font-semibold text-night">{enrollment.currentDayNumber}</span>
            {enrollment.currentDayNumber >= expectedDay && (
              <span className="ml-1 text-[#22C55E] font-bold">✓</span>
            )}
          </p>
          <div className="space-y-2.5">
            <div>
              <div className="flex justify-between text-xs text-night/40 mb-1">
                <span>Plan</span>
                <span>Día {expectedDay} de 6</span>
              </div>
              <div className="h-2 bg-ice rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-glacier/40 transition-all duration-700"
                  style={{ width: `${Math.min((expectedDay / 6) * 100, 100)}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs text-night/40 mb-1">
                <span>Actual</span>
                <span>Día {enrollment.currentDayNumber} de 6</span>
              </div>
              <div className="h-2 bg-ice rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{
                    width: `${Math.min((enrollment.currentDayNumber / 6) * 100, 100)}%`,
                    background: 'linear-gradient(90deg,#1E88FF,#8B5CF6)',
                  }}
                />
              </div>
            </div>
          </div>
        </div>
    </div>
    </>
  )
}
