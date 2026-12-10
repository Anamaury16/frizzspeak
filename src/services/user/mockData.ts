import type { User, UserSettings, Enrollment } from '../../types'

// ─── Users ────────────────────────────────────────────────────────────────────

export const userMaria: User = {
  id: 'user-1',
  email: 'maria.garcia@example.com',
  fullName: 'María García',
  avatarUrl: undefined,
  createdAt: '2026-10-28T09:00:00.000Z',
}

export const userCarlos: User = {
  id: 'user-2',
  email: 'carlos.lopez@example.com',
  fullName: 'Carlos López',
  avatarUrl: undefined,
  createdAt: '2026-03-15T10:00:00.000Z',
}

export const allUsers: User[] = [userMaria, userCarlos]

// ─── Settings ─────────────────────────────────────────────────────────────────

export const settingsMaria: UserSettings = {
  userId: 'user-1',
  appearanceMode: 'light',
  audioAccent: 'us',
  defaultPlaybackSpeed: 1,
  spanishHelpLevel: 'lots',
}

export const settingsCarlos: UserSettings = {
  userId: 'user-2',
  appearanceMode: 'light',
  audioAccent: 'uk',
  defaultPlaybackSpeed: 1.25,
  spanishHelpLevel: 'little',
}

export const allSettings: UserSettings[] = [settingsMaria, settingsCarlos]

// ─── Enrollments ──────────────────────────────────────────────────────────────

export const enrollmentMaria: Enrollment = {
  id: 'enr-1',
  userId: 'user-1',
  language: 'english',
  studyMode: 'intensive',
  currentLevel: 'A1',
  currentModuleId: 'mod-a1',
  currentDayNumber: 1,
  startedAt: '2026-10-31T08:00:00.000Z',
  updatedAt: '2026-11-02T08:00:00.000Z',
}

export const enrollmentCarlos: Enrollment = {
  id: 'enr-2',
  userId: 'user-2',
  language: 'english',
  studyMode: 'semi_intensive',
  currentLevel: 'B1',
  currentModuleId: 'mod-b1',
  currentDayNumber: 3,
  startedAt: '2026-03-15T10:00:00.000Z',
  updatedAt: '2026-11-02T09:30:00.000Z',
}

export const allEnrollments: Enrollment[] = [enrollmentMaria, enrollmentCarlos]
