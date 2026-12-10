import { supabase } from '../../lib/supabase'
import type { Certificate, CEFRLevel, Enrollment, Language, ExamSection } from '../../types'
import { getModule, LEVELS, moduleIdFor } from '../curriculum'

function mapCert(row: Record<string, unknown>): Certificate {
  return {
    id: row.id as string,
    uniqueCode: row.unique_code as string,
    enrollmentId: row.enrollment_id as string,
    userId: row.user_id as string,
    userFullName: row.user_full_name as string,
    language: row.language as Language,
    level: row.level as CEFRLevel | 'final',
    issuedAt: row.issued_at as string,
    examScore: row.exam_score as number,
    sectionScores: (row.section_scores as Record<ExamSection, number>) ?? {},
    studyHours: row.study_hours as number,
    completedDays: row.completed_days as number,
  }
}

export async function getCertificates(enrollmentId: string): Promise<Certificate[]> {
  const { data, error } = await supabase
    .from('certificates')
    .select('*')
    .eq('enrollment_id', enrollmentId)
    .order('issued_at', { ascending: false })

  if (error) throw new Error(error.message)
  return (data ?? []).map(mapCert)
}

export async function getCertificate(certificateId: string): Promise<Certificate | null> {
  const { data } = await supabase.from('certificates').select('*').eq('id', certificateId).maybeSingle()
  return data ? mapCert(data) : null
}

export async function getAvailableLevels(
  enrollment: Enrollment,
): Promise<{ level: CEFRLevel | 'final'; status: 'earned' | 'available' | 'locked'; blockers?: string[] }[]> {
  const [certs, days] = await Promise.all([
    supabase.from('certificates').select('level').eq('enrollment_id', enrollment.id),
    supabase.from('day_progress').select('module_id').eq('enrollment_id', enrollment.id).eq('status', 'completed'),
  ])
  if (certs.error) throw new Error(certs.error.message)
  if (days.error) throw new Error(days.error.message)

  const earned = new Set((certs.data ?? []).map(c => c.level as string))
  const currentIndex = LEVELS.indexOf(enrollment.currentLevel)

  const levels = LEVELS.map((level, i) => {
    if (earned.has(level)) return { level, status: 'earned' as const }
    if (i > currentIndex) {
      return { level, status: 'locked' as const, blockers: [`Primero aprueba el nivel ${LEVELS[i - 1]}`] }
    }
    const total = getModule(moduleIdFor(level))?.totalDays ?? 0
    const done = (days.data ?? []).filter(d => d.module_id === moduleIdFor(level)).length
    return done >= total
      ? { level, status: 'available' as const, blockers: ['Ya puedes presentar el examen desde Mi ruta'] }
      : { level, status: 'locked' as const, blockers: [`Completa los ${total} días del nivel (llevas ${done})`, 'Aprueba el examen de nivel'] }
  })
  return [
    ...levels,
    earned.has('final')
      ? { level: 'final' as const, status: 'earned' as const }
      : { level: 'final' as const, status: 'locked' as const, blockers: ['Aprueba el examen de C1'] },
  ]
}
