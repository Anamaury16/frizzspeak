import { supabase } from '../../lib/supabase'
import type { Certificate, CEFRLevel, Language, ExamSection } from '../../types'

const LEVELS: (CEFRLevel | 'final')[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'final']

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
  enrollmentId: string,
): Promise<{ level: CEFRLevel | 'final'; status: 'earned' | 'available' | 'locked'; blockers?: string[] }[]> {
  const [{ data: certs }, { data: modProgress }] = await Promise.all([
    supabase.from('certificates').select('level').eq('enrollment_id', enrollmentId),
    supabase.from('module_progress').select('module_id, status').eq('enrollment_id', enrollmentId),
  ])

  const earnedLevels = new Set((certs ?? []).map(c => c.level))
  const moduleStatusMap: Record<string, string> = {}
  for (const m of modProgress ?? []) moduleStatusMap[m.module_id] = m.status

  return LEVELS.map((level, i) => {
    if (earnedLevels.has(level)) return { level, status: 'earned' as const }

    const moduleId = level === 'final' ? 'mod-c1' : `mod-${level.toLowerCase()}`
    const modSt = moduleStatusMap[moduleId]

    if (modSt === 'completed') {
      return { level, status: 'available' as const }
    }

    const prevLevel = i > 0 ? LEVELS[i - 1] : null
    const prevModuleId = prevLevel ? (prevLevel === 'final' ? 'mod-c1' : `mod-${prevLevel.toString().toLowerCase()}`) : null
    const prevCompleted = !prevModuleId || moduleStatusMap[prevModuleId] === 'completed'

    return {
      level,
      status: 'locked' as const,
      blockers: prevCompleted
        ? ['Completa todos los días del módulo', 'Mantén el repaso al día']
        : [`Primero completa el nivel ${prevLevel}`],
    }
  })
}
