import type { SRSRating, WordStatus } from '../types'

// Repetición espaciada (SM-2 simplificado).

export interface Schedule {
  interval: number // en días; 0 = se repite en un minuto
  easeFactor: number
}

const EASE_CHANGE: Record<SRSRating, number> = { again: -0.2, hard: -0.15, good: 0, easy: 0.15 }

export function nextSchedule(rating: SRSRating, { interval, easeFactor }: Schedule): Schedule {
  const ease = Math.min(3, Math.max(1.3, easeFactor + EASE_CHANGE[rating]))
  switch (rating) {
    case 'again': return { interval: 0, easeFactor: ease }
    case 'hard':  return { interval: Math.max(1, Math.round(interval * 1.2)), easeFactor: ease }
    case 'good':  return { interval: interval < 1 ? 1 : interval < 3 ? 4 : Math.round(interval * ease), easeFactor: ease }
    case 'easy':  return { interval: interval < 1 ? 4 : Math.round(interval * ease * 1.3), easeFactor: ease }
  }
}

export function dueDateFor(interval: number, from: Date = new Date()): string {
  const ms = interval === 0 ? 60_000 : interval * 86_400_000
  return new Date(from.getTime() + ms).toISOString()
}

export function statusFor(interval: number): WordStatus {
  return interval >= 21 ? 'mastered' : 'learning'
}

export function describeInterval(interval: number): string {
  if (interval === 0) return 'en 1 min'
  return interval === 1 ? 'en 1 día' : `en ${interval} días`
}
