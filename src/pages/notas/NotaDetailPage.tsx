import { useState, useEffect, useRef, useCallback } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  ArrowLeft,
  Sparkles,
  Download,
  Trash2,
  X,
  CheckSquare,
  Square,
} from 'lucide-react'
import type { Note, NoteSection, NoteTemplate } from '../../types'
import { getNote, updateNote, deleteNote } from '../../services/notes'
import EmptyState from '../../components/ui/EmptyState'
import SkeletonCard from '../../components/ui/SkeletonCard'
import { escapeHtml, printDocument } from '../../lib/print'
import { useToast } from '../../contexts/ToastContext'
import { NotebookPen } from 'lucide-react'
import PageHeader from '../../components/layout/PageHeader'

// ─── Helpers ─────────────────────────────────────────────────────────────────

const templateLabels: Record<NoteTemplate, string> = {
  blank:           'En blanco',
  daily:           'Nota del día',
  interview_prep:  'Preparación de entrevista',
  grammar_summary: 'Resumen de gramática',
  work_vocabulary: 'Vocabulario de mi trabajo',
}

function timeAgo(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime()
  const diffSec = Math.floor(diffMs / 1000)
  if (diffSec < 5)  return 'justo ahora'
  if (diffSec < 60) return `hace ${diffSec} segundos`
  const diffMin = Math.floor(diffSec / 60)
  if (diffMin < 60) return `hace ${diffMin} min`
  const diffH = Math.floor(diffMin / 60)
  if (diffH < 24)   return `hace ${diffH}h`
  const diffD = Math.floor(diffH / 24)
  return `hace ${diffD} días`
}

// ─── Checklist section ────────────────────────────────────────────────────────

function ChecklistSection({
  content,
  onChange,
}: {
  content: string
  onChange: (newContent: string) => void
}) {
  const lines = content.split('\n').filter(Boolean)

  const toggleLine = (index: number) => {
    const updated = lines.map((line, i) => {
      if (i !== index) return line
      if (line.startsWith('- [x] ')) return line.replace('- [x] ', '- [ ] ')
      if (line.startsWith('- [ ] ')) return line.replace('- [ ] ', '- [x] ')
      return line
    })
    onChange(updated.join('\n'))
  }

  const isChecked = (line: string) => line.startsWith('- [x] ')
  const getLabel = (line: string) =>
    line.replace(/^- \[[ x]\] /, '').replace(/^- /, '')

  return (
    <div className="space-y-2">
      {lines.map((line, i) => {
        const checked = isChecked(line)
        return (
          <button
            key={i}
            onClick={() => toggleLine(i)}
            className="w-full flex items-start gap-2.5 text-left py-1 hover:bg-ice rounded-lg px-1 transition-colors focus:outline-none focus:ring-2 focus:ring-glacier/50"
          >
            {checked
              ? <CheckSquare className="w-4 h-4 text-glacier shrink-0 mt-0.5" />
              : <Square className="w-4 h-4 text-night/30 shrink-0 mt-0.5" />
            }
            <span className={`text-sm ${checked ? 'line-through text-night/40' : 'text-night/80'}`}>
              {getLabel(line)}
            </span>
          </button>
        )
      })}
    </div>
  )
}

// ─── Editable section card ────────────────────────────────────────────────────

function SectionCard({
  section,
  isCommitments,
  onChange,
}: {
  section: NoteSection
  isCommitments: boolean
  onChange: (sectionId: string, content: string) => void
}) {
  return (
    <div className="bg-white rounded-2xl p-5 space-y-3">
      <h3 className="font-semibold text-night text-sm">{section.title}</h3>
      {isCommitments ? (
        <ChecklistSection
          content={section.content}
          onChange={content => onChange(section.id, content)}
        />
      ) : section.editable ? (
        <textarea
          value={section.content}
          onChange={e => onChange(section.id, e.target.value)}
          placeholder="Escribe aquí..."
          rows={Math.max(3, section.content.split('\n').length + 1)}
          className="w-full bg-snow border border-ice rounded-xl px-3.5 py-3 text-night text-sm placeholder:text-night/30 resize-none focus:outline-none focus:ring-2 focus:ring-glacier/50 leading-relaxed"
        />
      ) : (
        <div className="text-night/70 text-sm leading-relaxed whitespace-pre-wrap">
          {section.content || <span className="text-night/30 italic">Sin contenido</span>}
        </div>
      )}
    </div>
  )
}

// ─── Delete confirmation modal ────────────────────────────────────────────────

function DeleteModal({
  onConfirm,
  onCancel,
  deleting,
}: {
  onConfirm: () => void
  onCancel: () => void
  deleting: boolean
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-night/40 backdrop-blur-sm px-4"
      onClick={e => { if (e.target === e.currentTarget) onCancel() }}
    >
      <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-xl space-y-4">
        <div className="flex items-start justify-between">
          <h2 className="font-heading font-bold text-night text-lg pr-4">Eliminar esta nota</h2>
          <button
            onClick={onCancel}
            className="p-1.5 rounded-lg text-night/40 hover:text-night hover:bg-ice transition-colors focus:outline-none focus:ring-2 focus:ring-glacier/50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <p className="text-night/60 text-sm">
          ¿Eliminar esta nota? Esta acción no se puede deshacer.
        </p>
        <div className="flex gap-2 pt-1">
          <button
            onClick={onCancel}
            className="flex-1 px-4 py-2.5 rounded-xl border border-ice text-night/60 text-sm font-medium hover:border-glacier/40 transition-colors focus:outline-none focus:ring-2 focus:ring-glacier/50"
          >
            Cancelar
          </button>
          <button
            onClick={onConfirm}
            disabled={deleting}
            className="flex-1 px-4 py-2.5 rounded-xl bg-rose-500 text-white text-sm font-semibold hover:bg-rose-600 disabled:opacity-60 transition-colors focus:outline-none focus:ring-2 focus:ring-rose-300"
          >
            {deleting ? 'Eliminando...' : 'Eliminar'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

function printNote(title: string, sections: NoteSection[]) {
  const body = sections
    .filter(s => s.content.trim())
    .map(s => `<section><h2>${escapeHtml(s.title)}</h2><p>${escapeHtml(s.content)}</p></section>`).join('')
  printDocument(title, `
    @page{margin:18mm} h1{font-size:20pt;margin-bottom:6mm} section{margin-bottom:6mm}
    h2{font-size:12pt;color:#1E88FF;margin-bottom:1.5mm;break-after:avoid} p{font-size:11pt;line-height:1.6;white-space:pre-wrap}`,
    `<h1>${escapeHtml(title)}</h1>${body || '<p>Esta nota está vacía.</p>'}`)
}

type SaveStatus = 'idle' | 'saving' | 'saved' | 'failed'

export default function NotaDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { showToast } = useToast()

  const [note, setNote] = useState<Note | null>(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  const [sections, setSections] = useState<NoteSection[]>([])
  const [title, setTitle] = useState('')
  const [editingTitle, setEditingTitle] = useState(false)

  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle')
  const [savedAt, setSavedAt] = useState<string | null>(null)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    if (!id) return
    setLoading(true)
    getNote(id)
      .then(n => {
        if (!n) { setNotFound(true); return }
        setNote(n)
        setSections(n.sections.map(s => ({ ...s })))
        setTitle(n.title)
        setSavedAt(n.updatedAt)
      })
      .finally(() => setLoading(false))
  }, [id])

  // Auto-save debounced
  const triggerSave = useCallback(
    (updatedTitle: string, updatedSections: NoteSection[]) => {
      if (!id) return
      if (debounceRef.current) clearTimeout(debounceRef.current)
      setSaveStatus('saving')
      debounceRef.current = setTimeout(async () => {
        try {
          const saved = await updateNote(id, updatedTitle.trim() || 'Sin título', updatedSections)
          setSavedAt(saved.updatedAt)
          setSaveStatus('saved')
        } catch (err) {
          console.error(err)
          setSaveStatus('failed')
        }
      }, 1500)
    },
    [id],
  )

  const handleSectionChange = (sectionId: string, content: string) => {
    const updated = sections.map(s => s.id === sectionId ? { ...s, content } : s)
    setSections(updated)
    triggerSave(title, updated)
  }

  const handleDeleteConfirm = async () => {
    if (!id) return
    setDeleting(true)
    try {
      await deleteNote(id)
      navigate('/notas')
    } catch {
      showToast('No se pudo eliminar la nota', 'error')
      setDeleting(false)
      setShowDeleteModal(false)
    }
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 md:px-6 py-6 pb-24 space-y-4">
        <SkeletonCard lines={2} />
        <SkeletonCard lines={4} />
        <SkeletonCard lines={4} />
        <SkeletonCard lines={3} />
      </div>
    )
  }

  if (notFound || !note) {
    return (
      <div className="max-w-4xl mx-auto px-4 md:px-6 py-6 pb-24">
        <Link
          to="/notas"
          className="inline-flex items-center gap-1.5 text-sm text-night/50 hover:text-glacier transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Mi cuaderno
        </Link>
        <EmptyState
          icon={NotebookPen}
          title="Nota no encontrada"
          description="No pudimos encontrar esta nota. Puede que haya sido eliminada."
          actionLabel="Ver todas las notas"
          onAction={() => navigate('/notas')}
        />
      </div>
    )
  }

  return (
    <>
      <PageHeader title={title} backTo="/notas" backLabel="Mi cuaderno" />
      <div className="max-w-4xl mx-auto px-4 md:px-6 py-6 pb-24 space-y-4">

        {/* ── Note header ── */}
        <div className="bg-white rounded-2xl p-5 space-y-3">
          {/* Template + auto badge */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-ice text-glacier">
              {templateLabels[note.template]}
            </span>
            {note.isAutoGenerated && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-violet-100 text-violet-700">
                <Sparkles className="w-3 h-3" />
                Generada automáticamente
              </span>
            )}
          </div>

          {/* Editable title */}
          {editingTitle ? (
            <input
              autoFocus
              value={title}
              onChange={e => {
                setTitle(e.target.value)
                triggerSave(e.target.value, sections)
              }}
              onBlur={() => setEditingTitle(false)}
              onKeyDown={e => { if (e.key === 'Enter') setEditingTitle(false) }}
              className="w-full font-heading font-bold text-2xl text-night bg-snow border border-glacier/30 rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-glacier/50"
            />
          ) : (
            <h1
              onClick={() => setEditingTitle(true)}
              className="font-heading font-bold text-2xl text-night cursor-text hover:bg-ice rounded-xl px-3 py-1.5 -mx-3 transition-colors"
              title="Haz clic para editar"
            >
              {title}
            </h1>
          )}

          {/* Tags */}
          {note.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {note.tags.map(tag => (
                <span
                  key={tag}
                  className="px-2 py-0.5 rounded-full text-xs font-medium bg-night/5 text-night/50"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* Save status */}
          <p className="text-xs text-night/30">
            {saveStatus === 'saving' && 'Guardando...'}
            {saveStatus === 'failed' && 'No se pudo guardar. Revisa tu conexión y vuelve a editar.'}
            {saveStatus === 'saved' && savedAt && `Guardado ${timeAgo(savedAt)}`}
            {saveStatus === 'idle' && savedAt && `Guardado ${timeAgo(savedAt)}`}
          </p>
        </div>

        {/* ── Sections ── */}
        {sections.map(section => {
          const isCommitments =
            note.template === 'daily' && section.title === 'Compromisos para mañana'
          return (
            <SectionCard
              key={section.id}
              section={section}
              isCommitments={isCommitments}
              onChange={handleSectionChange}
            />
          )
        })}

        {/* ── Actions ── */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            onClick={() => printNote(title, sections)}
            className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-ice text-night/70 text-sm font-medium hover:border-glacier/40 hover:text-night transition-colors focus:outline-none focus:ring-2 focus:ring-glacier/50"
          >
            <Download className="w-4 h-4" />
            Guardar PDF
          </button>
          <button
            onClick={() => setShowDeleteModal(true)}
            className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-rose-200 text-rose-500 text-sm font-medium hover:bg-rose-50 transition-colors focus:outline-none focus:ring-2 focus:ring-rose-200"
          >
            <Trash2 className="w-4 h-4" />
            Eliminar nota
          </button>
        </div>
      </div>

      {showDeleteModal && (
        <DeleteModal
          onConfirm={handleDeleteConfirm}
          onCancel={() => setShowDeleteModal(false)}
          deleting={deleting}
        />
      )}
    </>
  )
}
