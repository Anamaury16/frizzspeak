import { useState, useEffect } from 'react'
import { Award, Lock, ChevronDown, ChevronUp, Download, Trophy } from 'lucide-react'
import EmptyState from '../../components/ui/EmptyState'
import SkeletonCard from '../../components/ui/SkeletonCard'
import { escapeHtml, printDocument } from '../../lib/print'
import { getCertificates, getAvailableLevels } from '../../services/certificates'
import type { Certificate, CEFRLevel } from '../../types'
import PageHeader from '../../components/layout/PageHeader'
import { useEnrollment } from '../../contexts/AuthContext'

const LEVEL_COLORS: Record<string, string> = {
  A1: '#22D3EE',
  A2: '#38BDF8',
  B1: '#1E88FF',
  B2: '#8B5CF6',
  C1: '#EC4899',
  final: '#FBBF24',
}

const LEVEL_LABELS: Record<string, string> = {
  A1: 'A1 · Principiante',
  A2: 'A2 · Elemental',
  B1: 'B1 · Intermedio',
  B2: 'B2 · Intermedio alto',
  C1: 'C1 · Avanzado',
  final: 'Certificado final del programa',
}

const SECTION_LABELS: Record<string, string> = {
  reading: 'Lectura',
  listening: 'Comprensión auditiva',
  grammar: 'Gramática',
  vocabulary: 'Vocabulario',
  writing: 'Escritura',
  simulation: 'Simulación',
}

function CertificatePreview({ cert }: { cert: Certificate }) {
  const levelColor = LEVEL_COLORS[cert.level] ?? '#1E88FF'
  const issuedDate = new Date(cert.issuedAt).toLocaleDateString('es-CO', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  return (
    <div className="mt-4 border border-ice rounded-xl p-5 bg-ice/30">
      <div
        className="rounded-xl p-5 text-center mb-4"
        style={{ background: `${levelColor}12`, border: `1.5px solid ${levelColor}30` }}
      >
        <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: levelColor }}>
          Certificado de Finalización
        </p>
        <h3 className="font-heading text-xl font-bold text-night mb-1">{cert.userFullName}</h3>
        <p className="text-sm text-night/60 mb-2">
          Ha completado exitosamente el nivel{' '}
          <strong style={{ color: levelColor }}>{cert.level}</strong> del programa FrizzSpeak
        </p>
        <p className="text-xs text-night/40">{issuedDate}</p>
      </div>

      {/* Score bars */}
      <div className="space-y-2 mb-4">
        <p className="text-xs font-semibold text-night/50 uppercase tracking-wide mb-2">
          Resultados por sección
        </p>
        {Object.entries(cert.sectionScores).map(([key, score]) => (
          <div key={key}>
            <div className="flex justify-between text-xs text-night/60 mb-0.5">
              <span>{SECTION_LABELS[key] ?? key}</span>
              <span className="font-semibold">{score}%</span>
            </div>
            <div className="h-1.5 bg-ice rounded-full overflow-hidden">
              <div
                className="h-full rounded-full"
                style={{ width: `${score}%`, background: levelColor }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between text-xs text-night/40 pt-3 border-t border-ice mb-3">
        <span>{cert.studyHours} horas de estudio</span>
        <span>{cert.completedDays} días completados</span>
      </div>

      <div
        className="rounded-lg px-3 py-2 text-center mb-3"
        style={{ background: `${levelColor}10` }}
      >
        <p className="text-xs font-mono text-night/50 tracking-wider">{cert.uniqueCode}</p>
      </div>

      <p className="text-xs text-night/35 text-center leading-relaxed">
        Certificado de finalización del nivel {cert.level} según el programa de la plataforma,
        alineado al MCER. No constituye una acreditación oficial.
      </p>
    </div>
  )
}

function printCertificate(cert: Certificate) {
  const color = LEVEL_COLORS[cert.level] ?? '#1E88FF'
  const date = new Date(cert.issuedAt).toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' })
  const achievement = cert.level === 'final'
    ? 'Ha completado el programa de inglés, del nivel <b>A1</b> al <b>C1</b>'
    : `Ha completado el nivel <b>${cert.level}</b> de inglés`
  const scores = Object.entries(cert.sectionScores)
    .map(([key, score]) => `<li>${SECTION_LABELS[key] ?? escapeHtml(key)}<b>${score}%</b></li>`).join('')

  printDocument(`Certificado ${cert.level} - ${cert.userFullName}`, `
    @page{size:A4 landscape;margin:0}
    main{width:297mm;height:209mm;padding:14mm}
    .frame{height:100%;border:1.2mm solid ${color};border-radius:6mm;padding:14mm 20mm;display:flex;flex-direction:column;align-items:center;justify-content:space-between;text-align:center}
    .brand{font-size:20pt;font-weight:800;color:${color}} .kind{letter-spacing:.25em;text-transform:uppercase;font-size:11pt;margin-top:2mm}
    h1{font-size:34pt;margin:4mm 0} p{font-size:14pt} ul{list-style:none;padding:0;display:flex;gap:7mm;font-size:10pt} li b{display:block;font-size:14pt;color:${color}}
    small{font-size:8.5pt;color:#5b6788;line-height:1.6}`, `
    <main><div class="frame">
      <div><div class="brand">FrizzSpeak</div><div class="kind">Certificado de finalización</div></div>
      <div><p>Otorgado a</p><h1>${escapeHtml(cert.userFullName)}</h1><p>${achievement}</p><p>con un puntaje de <b>${cert.examScore}%</b></p></div>
      <ul>${scores}</ul>
      <small>${date} · Código ${escapeHtml(cert.uniqueCode)}<br>Certificado de finalización según el programa de la plataforma. No constituye una acreditación oficial.</small>
    </div></main>`)
}

function EarnedCertCard({ cert }: { cert: Certificate }) {
  const [expanded, setExpanded] = useState(false)
  const levelColor = LEVEL_COLORS[cert.level] ?? '#1E88FF'

  const issuedDate = new Date(cert.issuedAt).toLocaleDateString('es-CO', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })

  return (
    <div className="rounded-2xl overflow-hidden shadow-md">
      {/* Hero gradient banner */}
      <div className="gradient-aurora-intense p-6 text-white">
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
            <Trophy className="w-7 h-7 text-[#FBBF24]" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white/70 text-xs font-semibold uppercase tracking-widest mb-0.5">
              FrizzSpeak
            </p>
            <h2 className="font-heading text-lg font-bold text-white leading-tight">
              Certificado de Nivel {cert.level}
            </h2>
            <p className="text-white/70 text-sm">
              Inglés · MCER {cert.level}
            </p>
            <p className="text-white font-semibold text-sm mt-1">{cert.userFullName}</p>
          </div>
          <div
            className="shrink-0 px-2.5 py-1 rounded-full text-xs font-bold"
            style={{ background: levelColor, color: 'white' }}
          >
            {cert.level}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-white/70">
          <span>
            Fecha:{' '}
            <strong className="text-white">{issuedDate}</strong>
          </span>
          <span>
            Puntaje:{' '}
            <strong className="text-white">{cert.examScore}%</strong>
          </span>
          <span className="truncate">
            Código:{' '}
            <strong className="text-white font-mono">{cert.uniqueCode}</strong>
          </span>
        </div>

        <div className="mt-4 flex items-center gap-3">
          <button
            onClick={() => printCertificate(cert)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl border border-white/40 text-white text-sm font-semibold hover:bg-white/10 transition-colors focus:outline-none focus:ring-2 focus:ring-white/30"
          >
            <Download className="w-4 h-4" />
            Guardar PDF
          </button>
          <button
            onClick={() => setExpanded((v) => !v)}
            className="flex items-center gap-1.5 text-white/70 hover:text-white text-sm font-medium transition-colors focus:outline-none"
          >
            Vista previa del certificado
            {expanded ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Expandable preview */}
      {expanded && (
        <div className="bg-white px-5 pb-5">
          <CertificatePreview cert={cert} />
        </div>
      )}
    </div>
  )
}

function LockedLevelCard({
  level,
  status,
  blockers,
}: {
  level: CEFRLevel | 'final'
  status: 'earned' | 'available' | 'locked'
  blockers?: string[]
}) {
  const levelColor = LEVEL_COLORS[level] ?? '#1E88FF'
  const isAvailable = status === 'available'

  return (
    <div
      className={`rounded-2xl border p-4 flex items-start gap-3 transition-colors ${
        isAvailable
          ? 'border-glacier/30 bg-glacier/5'
          : 'border-ice bg-white opacity-70'
      }`}
    >
      <div
        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
          isAvailable ? 'bg-glacier/10' : 'bg-ice'
        }`}
      >
        <Lock
          className="w-4 h-4"
          style={{ color: isAvailable ? levelColor : '#94a3b8' }}
        />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap mb-0.5">
          <p className="text-sm font-semibold text-night">{LEVEL_LABELS[level]}</p>
          {isAvailable && (
            <span
              className="text-xs font-bold px-2 py-0.5 rounded-full"
              style={{ background: `${levelColor}15`, color: levelColor }}
            >
              Disponible
            </span>
          )}
        </div>
        {blockers && blockers.length > 0 && (
          <ul className="mt-1 space-y-0.5">
            {blockers.map((b, i) => (
              <li key={i} className="text-xs text-night/45 flex items-start gap-1.5">
                <span className="mt-0.5 shrink-0">•</span>
                <span>{b}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

export default function CertificadosPage() {
  const enrollment = useEnrollment()
  const [certs, setCerts] = useState<Certificate[]>([])
  const [levelStatuses, setLevelStatuses] = useState<
    { level: CEFRLevel | 'final'; status: 'earned' | 'available' | 'locked'; blockers?: string[] }[]
  >([])
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    Promise.all([
      getCertificates(enrollment.id),
      getAvailableLevels(enrollment),
    ]).then(([c, ls]) => {
      setCerts(c)
      setLevelStatuses(ls)
    }).catch(err => {
      console.error(err)
      setFailed(true)
    }).finally(() => setLoading(false))
  }, [enrollment])

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 md:px-6 py-6 pb-24 space-y-4">
        <div className="h-8 w-52 bg-night/10 rounded-lg animate-pulse mb-2" />
        <SkeletonCard lines={4} />
        <SkeletonCard lines={3} />
      </div>
    )
  }

  const hasAnyCertificates = certs.length > 0
  const lockedLevels = levelStatuses.filter((ls) => ls.status !== 'earned' && ls.level !== 'final')
  const finalLevelStatus = levelStatuses.find((ls) => ls.level === 'final')

  return (
    <>
    <PageHeader title="Mis certificados" />
    <div className="max-w-6xl mx-auto px-4 md:px-6 py-6 pb-24 space-y-5">

      {/* ── Earned certificates or empty state ─────────────────── */}
      {hasAnyCertificates ? (
        <div className="space-y-4">
          {certs.map((cert) => (
            <EarnedCertCard key={cert.id} cert={cert} />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-ice shadow-sm">
          <EmptyState
            icon={Award}
            title={failed ? 'No pudimos cargar tus certificados' : 'Aún sin certificados'}
            description={failed ? 'Revisa tu conexión y recarga la página.' : 'Aprueba tu primer examen de nivel para obtener tu primer certificado.'}
          />
        </div>
      )}

      {/* ── Por obtener ─────────────────────────────────────────── */}
      {lockedLevels.length > 0 && (
        <div>
          <h2 className="font-heading text-base font-bold text-night mb-3">Por obtener</h2>
          <div className="space-y-3">
            {lockedLevels.map((ls) => (
              <LockedLevelCard
                key={ls.level}
                level={ls.level as CEFRLevel}
                status={ls.status}
                blockers={ls.blockers}
              />
            ))}
          </div>
        </div>
      )}

      {/* ── Certificado final del programa ──────────────────────── */}
      {finalLevelStatus && (
        <div className="rounded-2xl gradient-aurora-intense p-5 text-white shadow-md">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
              <Trophy className="w-6 h-6 text-[#FBBF24]" />
            </div>
            <div>
              <p className="text-xs font-semibold text-white/60 uppercase tracking-wide">
                Meta final
              </p>
              <h3 className="font-heading text-base font-bold text-white">
                Certificado final del programa
              </h3>
            </div>
          </div>
          <p className="text-sm text-white/75 leading-relaxed">
            Al aprobar C1 obtienes el certificado completo del programa: dominio
            del inglés del nivel A1 al C1, alineado al Marco Común Europeo de Referencia.
          </p>
          {finalLevelStatus.blockers && finalLevelStatus.blockers.length > 0 && (
            <div className="mt-3 flex items-start gap-2">
              <Lock className="w-4 h-4 text-white/50 mt-0.5 shrink-0" />
              <p className="text-xs text-white/50">{finalLevelStatus.blockers[0]}</p>
            </div>
          )}
        </div>
      )}
    </div>
    </>
  )
}
