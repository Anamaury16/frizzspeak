import { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search,
  LayoutList,
  LayoutGrid,
  BookOpen,
  ChevronDown,
} from 'lucide-react'
import type { WordType, CEFRLevel, WordStatus } from '../../types'
import { getWords, type LearnedWord } from '../../services/words'
import SkeletonCard from '../../components/ui/SkeletonCard'
import EmptyState from '../../components/ui/EmptyState'
import AudioPlayer from '../../components/ui/AudioPlayer'
import PageHeader from '../../components/layout/PageHeader'
import { useEnrollment } from '../../contexts/AuthContext'

// ─── Type badge ─────────────────────────────────────────────────────────────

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

const statusDotConfig: Record<WordStatus, { color: string; label: string }> = {
  new:      { color: 'bg-glacier', label: 'Nueva' },
  learning: { color: 'bg-[#F59E0B]', label: 'Aprendiendo' },
  mastered: { color: 'bg-[#22C55E]', label: 'Dominada' },
}

const typeFilterOptions: { value: WordType | 'all'; label: string }[] = [
  { value: 'all',          label: 'Todos' },
  { value: 'daily_life',   label: 'Vida diaria' },
  { value: 'personal',     label: 'Personal' },
  { value: 'professional', label: 'Profesional' },
  { value: 'phrasal_verb', label: 'Phrasal' },
  { value: 'collocation',  label: 'Colocación' },
  { value: 'idiom',        label: 'Idiom' },
]

const levelOptions: CEFRLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1']
const statusOptions: { value: WordStatus | 'all'; label: string }[] = [
  { value: 'all',      label: 'Todos' },
  { value: 'new',      label: 'Nuevas' },
  { value: 'learning', label: 'Aprendiendo' },
  { value: 'mastered', label: 'Dominadas' },
]

// ─── Sub-components ──────────────────────────────────────────────────────────

function TypeBadge({ type }: { type: WordType }) {
  const { label, className } = typeBadgeConfig[type]
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${className}`}>
      {label}
    </span>
  )
}

function LevelBadge({ level }: { level: CEFRLevel }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${levelColors[level]}`}>
      {level}
    </span>
  )
}

function StatusDot({ status }: { status: WordStatus }) {
  const { color, label } = statusDotConfig[status]
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-night/50">
      <span className={`w-2 h-2 rounded-full ${color}`} />
      {label}
    </span>
  )
}

/** Hace que una tarjeta se comporte como botón, también con el teclado. */
function clickable(onClick: () => void) {
  return {
    role: 'button',
    tabIndex: 0,
    onClick,
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault()
        onClick()
      }
    },
  }
}

// ─── Word row (list view) ─────────────────────────────────────────────────────

function WordRow({ item, onClick }: { item: LearnedWord; onClick: () => void }) {
  const { word, status } = item
  return (
    <div
      {...clickable(onClick)}
      className="w-full cursor-pointer flex items-center gap-3 bg-white rounded-2xl px-4 py-3.5 hover:shadow-md transition-shadow text-left focus:outline-none focus:ring-2 focus:ring-glacier/50"
    >
      {/* Left: word + IPA */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-heading font-bold text-night text-base">{word.word}</span>
          <span className="text-night/40 text-sm">→</span>
          <span className="text-night/70 text-sm">{word.translation}</span>
        </div>
        {word.ipa && (
          <p className="text-xs text-night/40 mt-0.5 font-mono">{word.ipa}</p>
        )}
      </div>

      {/* Right: badges + audio */}
      <div className="flex items-center gap-2 shrink-0 flex-wrap justify-end">
        <TypeBadge type={word.type} />
        <LevelBadge level={word.level} />
        <StatusDot status={status} />
        <AudioPlayer text={word.word} compact />
      </div>
    </div>
  )
}

// ─── Word card (grid view) ────────────────────────────────────────────────────

function WordCard({ item, onClick }: { item: LearnedWord; onClick: () => void }) {
  const { word, status } = item
  return (
    <div
      {...clickable(onClick)}
      className="w-full cursor-pointer bg-white rounded-2xl p-4 hover:shadow-md transition-shadow text-left flex flex-col gap-2 focus:outline-none focus:ring-2 focus:ring-glacier/50"
    >
      <p className="font-heading font-bold text-night text-lg leading-tight">{word.word}</p>
      <p className="text-night/60 text-sm">{word.translation}</p>
      <div className="flex items-center gap-1.5 flex-wrap mt-1">
        <LevelBadge level={word.level} />
        <TypeBadge type={word.type} />
      </div>
      <div className="flex items-center justify-between mt-auto pt-1">
        <StatusDot status={status} />
        <AudioPlayer text={word.word} compact />
      </div>
    </div>
  )
}

// ─── Dropdown ────────────────────────────────────────────────────────────────

function Dropdown<T extends string>({
  label: _label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T
  options: { value: T; label: string }[]
  onChange: (v: T) => void
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={e => onChange(e.target.value as T)}
        className="appearance-none bg-white border border-ice text-night text-sm rounded-xl pl-3 pr-8 py-1.5 focus:outline-none focus:ring-2 focus:ring-glacier/50 cursor-pointer"
      >
        {options.map(opt => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
      <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-night/40 pointer-events-none" />
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function PalabrasPage() {
  const navigate = useNavigate()
  const { id: enrollmentId } = useEnrollment()

  const [words, setWords] = useState<LearnedWord[]>([])
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)
  const [view, setView] = useState<'list' | 'grid'>('list')

  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState<WordType | 'all'>('all')
  const [levelFilter, setLevelFilter] = useState<CEFRLevel | 'all'>('all')
  const [statusFilter, setStatusFilter] = useState<WordStatus | 'all'>('all')
  const [savedOnly, setSavedOnly] = useState(false)

  useEffect(() => {
    getWords(enrollmentId)
      .then(setWords)
      .catch(err => {
        console.error(err)
        setFailed(true)
      })
      .finally(() => setLoading(false))
  }, [enrollmentId])

  const filtered = useMemo(() => {
    let result = words

    if (typeFilter !== 'all') {
      result = result.filter(w => w.word.type === typeFilter)
    }
    if (levelFilter !== 'all') {
      result = result.filter(w => w.word.level === levelFilter)
    }
    if (statusFilter !== 'all') {
      result = result.filter(w => w.status === statusFilter)
    }
    if (savedOnly) {
      result = result.filter(w => w.saved)
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase()
      result = result.filter(
        ({ word: w }) =>
          w.word.toLowerCase().includes(q) ||
          w.translation.toLowerCase().includes(q) ||
          w.exampleSentence.toLowerCase().includes(q),
      )
    }

    return result
  }, [words, typeFilter, levelFilter, statusFilter, savedOnly, search])

  const nothingSaved = savedOnly && !words.some(w => w.saved)

  return (
    <>
    <PageHeader
      title="Mis palabras"
      action={
        <div className="flex items-center gap-1 bg-ice rounded-xl p-1">
          <button
            onClick={() => setView('list')}
            className={`p-2 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-glacier/50 ${
              view === 'list' ? 'bg-white text-glacier shadow-sm' : 'text-night/40 hover:text-night'
            }`}
            aria-label="Vista lista"
          >
            <LayoutList className="w-4 h-4" />
          </button>
          <button
            onClick={() => setView('grid')}
            className={`p-2 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-glacier/50 ${
              view === 'grid' ? 'bg-white text-glacier shadow-sm' : 'text-night/40 hover:text-night'
            }`}
            aria-label="Vista cuadrícula"
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
        </div>
      }
    />
    <div className="max-w-6xl mx-auto px-4 md:px-6 py-6 pb-24">

      {/* ── Search ── */}
      <div className="relative mb-4">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-night/30" />
        <input
          type="text"
          placeholder="Buscar palabras..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full bg-white border border-ice rounded-2xl pl-10 pr-4 py-3 text-night text-sm placeholder:text-night/30 focus:outline-none focus:ring-2 focus:ring-glacier/50"
        />
      </div>

      {/* ── Filters row 1: type ── */}
      <div className="flex gap-2 flex-wrap mb-3">
        {typeFilterOptions.map(opt => (
          <button
            key={opt.value}
            onClick={() => setTypeFilter(opt.value)}
            className={`px-3 py-1.5 rounded-xl text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-glacier/50 ${
              typeFilter === opt.value
                ? 'bg-glacier text-white'
                : 'bg-white border border-ice text-night/60 hover:border-glacier/40 hover:text-night'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* ── Filters row 2: level + status + saved ── */}
      <div className="flex items-center gap-3 flex-wrap mb-6">
        <Dropdown<CEFRLevel | 'all'>
          label="Nivel"
          value={levelFilter}
          options={[{ value: 'all', label: 'Por nivel' }, ...levelOptions.map(l => ({ value: l as CEFRLevel | 'all', label: l }))]}
          onChange={setLevelFilter}
        />
        <Dropdown<WordStatus | 'all'>
          label="Estado"
          value={statusFilter}
          options={statusOptions as { value: WordStatus | 'all'; label: string }[]}
          onChange={setStatusFilter}
        />
        <button
          onClick={() => setSavedOnly(v => !v)}
          className={`px-3 py-1.5 rounded-xl text-sm font-medium border transition-colors focus:outline-none focus:ring-2 focus:ring-glacier/50 ${
            savedOnly
              ? 'bg-glacier text-white border-glacier'
              : 'bg-white border-ice text-night/60 hover:border-glacier/40 hover:text-night'
          }`}
        >
          Guardadas
        </button>

        {(search || typeFilter !== 'all' || levelFilter !== 'all' || statusFilter !== 'all' || savedOnly) && (
          <button
            onClick={() => {
              setSearch('')
              setTypeFilter('all')
              setLevelFilter('all')
              setStatusFilter('all')
              setSavedOnly(false)
            }}
            className="ml-auto text-xs text-night/40 hover:text-night underline focus:outline-none"
          >
            Limpiar filtros
          </button>
        )}
      </div>

      {/* ── Content ── */}
      {loading ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} lines={2} />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title={failed ? 'No pudimos cargar tus palabras' : nothingSaved ? 'Aún no tienes palabras guardadas' : 'Sin resultados'}
          description={failed ? 'Revisa tu conexión y recarga la página.' : nothingSaved ? 'Las palabras de tus clases se guardan aquí.' : 'Prueba con otros filtros.'}
        />
      ) : view === 'list' ? (
        <div className="flex flex-col gap-2.5">
          {filtered.map(item => (
            <WordRow
              key={item.word.id}
              item={item}
              onClick={() => navigate(`/palabras/${item.word.id}`)}
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {filtered.map(item => (
            <WordCard
              key={item.word.id}
              item={item}
              onClick={() => navigate(`/palabras/${item.word.id}`)}
            />
          ))}
        </div>
      )}

      {!loading && filtered.length > 0 && (
        <p className="text-center text-xs text-night/30 mt-6">
          {filtered.length} {filtered.length === 1 ? 'palabra' : 'palabras'}
        </p>
      )}
    </div>
    </>
  )
}
