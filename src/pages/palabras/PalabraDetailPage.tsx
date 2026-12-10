import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  ArrowLeft,
  AlertTriangle,
  Lightbulb,
  Target,
  Link2,
  BookMarked,
  CalendarClock,
  ChevronRight,
} from 'lucide-react'
import type { WordType, CEFRLevel, WordStatus } from '../../types'
import { getWord, saveWords, type LearnedWord } from '../../services/words'
import { useEnrollment } from '../../contexts/AuthContext'
import { daysBetween } from '../../lib/dates'
import AudioPlayer from '../../components/ui/AudioPlayer'
import EmptyState from '../../components/ui/EmptyState'
import SkeletonCard from '../../components/ui/SkeletonCard'
import { useToast } from '../../contexts/ToastContext'
import PageHeader from '../../components/layout/PageHeader'

// ─── Helpers ─────────────────────────────────────────────────────────────────

const typeBadgeConfig: Record<WordType, { label: string; className: string }> = {
  daily_life:    { label: 'Vida diaria',   className: 'bg-cyan-100 text-cyan-700' },
  personal:      { label: 'Personal',      className: 'bg-blue-100 text-blue-700' },
  professional:  { label: 'Profesional',   className: 'bg-violet-100 text-violet-700' },
  phrasal_verb:  { label: 'Phrasal verb',  className: 'bg-amber-100 text-amber-700' },
  collocation:   { label: 'Colocación',    className: 'bg-emerald-100 text-emerald-700' },
  idiom:         { label: 'Idiom',         className: 'bg-pink-100 text-pink-700' },
  extra:         { label: 'Extra',         className: 'bg-gray-100 text-gray-600' },
}

const levelColors: Record<CEFRLevel, string> = {
  A1: 'bg-cyan-100 text-cyan-700',
  A2: 'bg-sky-100 text-sky-600',
  B1: 'bg-blue-100 text-blue-700',
  B2: 'bg-violet-100 text-violet-700',
  C1: 'bg-pink-100 text-pink-700',
}

const statusConfig: Record<WordStatus, { label: string; dotColor: string }> = {
  new:      { label: 'Nueva',        dotColor: 'bg-glacier' },
  learning: { label: 'Aprendiendo',  dotColor: 'bg-[#F59E0B]' },
  mastered: { label: 'Dominada',     dotColor: 'bg-[#22C55E]' },
}

function describeReview(item: LearnedWord): string {
  if (!item.saved || !item.nextReviewAt) return 'Sin programar'
  const days = daysBetween(new Date(), new Date(item.nextReviewAt))
  if (days <= 0) return 'Hoy'
  return days === 1 ? 'Mañana' : `En ${days} días`
}

// ─── Section card ─────────────────────────────────────────────────────────────

function SectionCard({
  title,
  icon,
  iconColor = 'text-glacier',
  children,
}: {
  title: string
  icon?: React.ReactNode
  iconColor?: string
  children: React.ReactNode
}) {
  return (
    <div className="bg-white rounded-2xl p-5">
      {title && (
        <div className={`flex items-center gap-2 mb-3 ${iconColor}`}>
          {icon}
          <h2 className="font-heading font-semibold text-night text-base">{title}</h2>
        </div>
      )}
      {children}
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function PalabraDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { showToast } = useToast()

  const { id: enrollmentId } = useEnrollment()
  const [item, setItem] = useState<LearnedWord | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    if (!id) return
    try {
      setItem(await getWord(enrollmentId, id))
    } catch (err) {
      console.error(err)
      setItem(null)
    } finally {
      setLoading(false)
    }
  }, [enrollmentId, id])

  useEffect(() => { void load() }, [load])

  async function handleSave() {
    if (!item) return
    setSaving(true)
    try {
      await saveWords(enrollmentId, [item.word])
      await load()
      showToast('Palabra agregada a tu repaso', 'success')
    } catch (err) {
      console.error(err)
      showToast('No pudimos guardar la palabra', 'error')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 md:px-6 py-6 pb-24 space-y-4">
        <SkeletonCard lines={4} />
        <SkeletonCard lines={3} />
        <SkeletonCard lines={3} />
      </div>
    )
  }

  if (!item) {
    return (
      <div className="max-w-4xl mx-auto px-4 md:px-6 py-6 pb-24">
        <Link
          to="/palabras"
          className="inline-flex items-center gap-1.5 text-sm text-night/50 hover:text-glacier transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver a palabras
        </Link>
        <EmptyState
          icon={BookMarked}
          title="Palabra no encontrada"
          description="No pudimos encontrar esta palabra. Puede que haya sido eliminada."
          actionLabel="Ver todas las palabras"
          onAction={() => navigate('/palabras')}
        />
      </div>
    )
  }

  const { word, status } = item
  const { label: statusLabel, dotColor } = statusConfig[status]
  const { label: typeLabel, className: typeBadgeClass } = typeBadgeConfig[word.type]
  const hasRelations =
    (word.synonyms?.length ?? 0) > 0 ||
    (word.antonyms?.length ?? 0) > 0 ||
    (word.collocations?.length ?? 0) > 0

  return (
    <>
    <PageHeader title={word.word} backTo="/palabras" backLabel="Palabras" />
    <div className="max-w-6xl mx-auto px-4 md:px-6 py-6 pb-24">

      {/* ── 2-column layout ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* ── Left column (main info) — 2/3 width ── */}
        <div className="lg:col-span-2 space-y-4">

          {/* Word header */}
          <div className="bg-white rounded-2xl p-6 space-y-3 border border-ice">
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${typeBadgeClass}`}>
                {typeLabel}
              </span>
              <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${levelColors[word.level]}`}>
                {word.level}
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs text-night/50">
                <span className={`w-2 h-2 rounded-full ${dotColor}`} />
                {statusLabel}
              </span>
            </div>
            <h1 className="font-heading font-bold text-4xl text-night">{word.word}</h1>
            {(word.ipa || word.approximatePronunciation) && (
              <p className="text-night/50 text-sm font-mono">
                {word.ipa}
                {word.ipa && word.approximatePronunciation && ' · '}
                {word.approximatePronunciation}
              </p>
            )}
            <div className="flex items-center gap-2 flex-wrap">
              <AudioPlayer text={word.word} accent="us" label="US" compact />
              <AudioPlayer text={word.word} accent="uk" label="UK" compact />
              <AudioPlayer text={word.word} rate={0.6} label="Lento" compact />
            </div>
            <p className="text-glacier font-semibold text-xl">{word.translation}</p>
          </div>

          {/* La trampa */}
          {word.trap && (
            <div className="bg-amber-50 rounded-2xl p-5 border-l-4 border-[#F59E0B]">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="w-5 h-5 text-[#F59E0B]" />
                <h2 className="font-heading font-semibold text-night text-base">La trampa</h2>
              </div>
              <p className="text-night/70 text-sm leading-relaxed">{word.trap}</p>
            </div>
          )}

          {/* Ejemplos */}
          <SectionCard title="Ejemplos en contexto">
            <blockquote className="border-l-4 border-glacier/30 pl-4">
              <p className="text-night font-medium italic mb-1">"{word.exampleSentence}"</p>
              <p className="text-night/50 text-sm italic">{word.exampleTranslation}</p>
              <div className="mt-2"><AudioPlayer text={word.exampleSentence} compact label="Escuchar" /></div>
            </blockquote>
          </SectionCard>

          {/* Phrasal verb */}
          {word.type === 'phrasal_verb' && (word.phrasalVerbSeparable !== undefined || word.phrasalVerbUsage) && (
            <SectionCard title="Phrasal verb">
              {word.phrasalVerbSeparable !== undefined && (
                <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold mb-3 ${
                  word.phrasalVerbSeparable ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                }`}>
                  {word.phrasalVerbSeparable ? 'Separable' : 'Inseparable'}
                </span>
              )}
              {word.phrasalVerbUsage && (
                <p className="text-night/70 text-sm leading-relaxed">{word.phrasalVerbUsage}</p>
              )}
            </SectionCard>
          )}

          {/* Relations */}
          {hasRelations && (
            <div className="bg-white rounded-2xl p-5 border border-ice">
              <h2 className="font-heading font-semibold text-night text-base mb-4">Relaciones</h2>
              <div className="space-y-3">
                {(word.synonyms?.length ?? 0) > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-night/40 uppercase tracking-wide mb-1.5">Sinónimos</p>
                    <div className="flex flex-wrap gap-1.5">
                      {word.synonyms!.map(s => (
                        <span key={s} className="px-2.5 py-1 bg-ice text-glacier text-xs font-medium rounded-lg">{s}</span>
                      ))}
                    </div>
                  </div>
                )}
                {(word.antonyms?.length ?? 0) > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-night/40 uppercase tracking-wide mb-1.5">Antónimos</p>
                    <div className="flex flex-wrap gap-1.5">
                      {word.antonyms!.map(a => (
                        <span key={a} className="px-2.5 py-1 bg-rose-50 text-rose-600 text-xs font-medium rounded-lg">{a}</span>
                      ))}
                    </div>
                  </div>
                )}
                {(word.collocations?.length ?? 0) > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-night/40 uppercase tracking-wide mb-1.5">Colocaciones</p>
                    <div className="flex flex-wrap gap-1.5">
                      {word.collocations!.map(c => (
                        <span key={c} className="px-2.5 py-1 bg-emerald-50 text-emerald-700 text-xs font-medium rounded-lg">{c}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* ── Right column (tips, repaso, actions) — 1/3 width ── */}
        <div className="space-y-4">

          {/* Tips */}
          {(word.tipLearn || word.tipPractice || word.tipRelate) && (
            <div className="bg-white rounded-2xl p-5 border border-ice">
              <h2 className="font-heading font-semibold text-night text-base mb-4">Cómo aprenderla</h2>
              <div className="space-y-4">
                {word.tipLearn && (
                  <div className="flex gap-3">
                    <Lightbulb className="w-4 h-4 text-[#F59E0B] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-semibold text-night/40 uppercase tracking-wide mb-0.5">Aprenderla</p>
                      <p className="text-night/80 text-sm leading-relaxed">{word.tipLearn}</p>
                    </div>
                  </div>
                )}
                {word.tipPractice && (
                  <div className="flex gap-3">
                    <Target className="w-4 h-4 text-glacier shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-semibold text-night/40 uppercase tracking-wide mb-0.5">Practicarla</p>
                      <p className="text-night/80 text-sm leading-relaxed">{word.tipPractice}</p>
                    </div>
                  </div>
                )}
                {word.tipRelate && (
                  <div className="flex gap-3">
                    <Link2 className="w-4 h-4 text-violet-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-semibold text-night/40 uppercase tracking-wide mb-0.5">Relacionarla</p>
                      <p className="text-night/80 text-sm leading-relaxed">{word.tipRelate}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* En el repaso */}
          <div className="bg-white rounded-2xl p-5 border border-ice">
            <div className="flex items-center gap-2 mb-3">
              <CalendarClock className="w-4 h-4 text-glacier" />
              <h2 className="font-heading font-semibold text-night text-sm">En el repaso</h2>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-night/50">Estado</span>
                <span className="flex items-center gap-1.5 font-medium text-night">
                  <span className={`w-2 h-2 rounded-full ${dotColor}`} />
                  {statusLabel}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-night/50">Próximo repaso</span>
                <span className="font-medium text-night">{describeReview(item)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-night/50">Módulo</span>
                <span className="font-medium text-night">{word.level} · Día {word.dayNumber}</span>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-3">
            <button
              onClick={() => navigate('/repaso')}
              className="w-full flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-white text-sm font-semibold transition-opacity hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-glacier/50"
              style={{ background: 'linear-gradient(135deg,#1E88FF,#22D3EE)' }}
            >
              Practicar ahora
              <ChevronRight className="w-4 h-4" />
            </button>
            {!item.saved && (
              <button
                onClick={() => void handleSave()}
                disabled={saving}
                className="w-full flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white border border-ice text-night text-sm font-semibold hover:border-glacier/40 transition-colors focus:outline-none focus:ring-2 focus:ring-glacier/50 disabled:opacity-60"
              >
                <BookMarked className="w-4 h-4 text-glacier" />
                {saving ? 'Guardando…' : 'Agregar a mi repaso'}
              </button>
            )}
          </div>

        </div>
      </div>
    </div>
    </>
  )
}
