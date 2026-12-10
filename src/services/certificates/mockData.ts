import type { Certificate, CEFRLevel } from '../../types'

// ─── Carlos López certificates (enr-2) ───────────────────────────────────────
// Today = 2026-11-02
// 6 months ago ≈ 2026-05-02  → A1 cert
// 2 months ago ≈ 2026-09-02  → A2 cert

export const certificateA1: Certificate = {
  id: 'cert-001',
  uniqueCode: 'FRZSPK-A1-2026-0042',
  enrollmentId: 'enr-2',
  userId: 'user-2',
  userFullName: 'Carlos López',
  language: 'english',
  level: 'A1',
  issuedAt: '2026-05-02T14:00:00.000Z',
  examScore: 88,
  sectionScores: {
    reading: 90,
    listening: 85,
    grammar: 88,
    vocabulary: 92,
    writing: 80,
    simulation: 95,
  },
  studyHours: 45,
  completedDays: 6,
}

export const certificateA2: Certificate = {
  id: 'cert-002',
  uniqueCode: 'FRZSPK-A2-2026-0018',
  enrollmentId: 'enr-2',
  userId: 'user-2',
  userFullName: 'Carlos López',
  language: 'english',
  level: 'A2',
  issuedAt: '2026-09-02T14:00:00.000Z',
  examScore: 82,
  sectionScores: {
    reading: 80,
    listening: 78,
    grammar: 85,
    vocabulary: 88,
    writing: 75,
    simulation: 90,
  },
  studyHours: 50,
  completedDays: 6,
}

export const certificatesEnr2: Certificate[] = [certificateA1, certificateA2]

// ─── María García: no certificates yet ───────────────────────────────────────
export const certificatesEnr1: Certificate[] = []

// ─── Available levels per enrollment ─────────────────────────────────────────

export type LevelStatus = {
  level: CEFRLevel | 'final'
  status: 'earned' | 'available' | 'locked'
  blockers?: string[]
}

export const levelStatusEnr1: LevelStatus[] = [
  {
    level: 'A1',
    status: 'available',
    blockers: ['Completa los 6 días del módulo A1', 'Obtén al menos 70% en el simulacro'],
  },
  {
    level: 'A2',
    status: 'locked',
    blockers: ['Obtén tu certificado A1 primero'],
  },
  {
    level: 'B1',
    status: 'locked',
    blockers: ['Obtén tu certificado A2 primero'],
  },
  {
    level: 'B2',
    status: 'locked',
    blockers: ['Obtén tu certificado B1 primero'],
  },
  {
    level: 'C1',
    status: 'locked',
    blockers: ['Obtén tu certificado B2 primero'],
  },
  {
    level: 'final',
    status: 'locked',
    blockers: ['Obtén todos los certificados A1–C1'],
  },
]

export const levelStatusEnr2: LevelStatus[] = [
  { level: 'A1', status: 'earned' },
  { level: 'A2', status: 'earned' },
  {
    level: 'B1',
    status: 'available',
    blockers: ['Completa los 6 días del módulo B1', 'Obtén al menos 75% en el simulacro'],
  },
  {
    level: 'B2',
    status: 'locked',
    blockers: ['Obtén tu certificado B1 primero'],
  },
  {
    level: 'C1',
    status: 'locked',
    blockers: ['Obtén tu certificado B2 primero'],
  },
  {
    level: 'final',
    status: 'locked',
    blockers: ['Obtén todos los certificados A1–C1'],
  },
]
