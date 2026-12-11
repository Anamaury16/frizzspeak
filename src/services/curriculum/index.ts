import type { CEFRLevel, ContentStatus, Day, Enrollment, Module } from '../../types'
import { allModules } from './mockData'

// El contenido del curso es estático; el progreso vive en services/progress.

export const LEVELS: CEFRLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1']

export function moduleIdFor(level: CEFRLevel): string {
  return `mod-${level.toLowerCase()}`
}

export function nextLevel(level: CEFRLevel): CEFRLevel | null {
  return LEVELS[LEVELS.indexOf(level) + 1] ?? null
}

export function getModule(moduleId: string): Module | null {
  return allModules.find(m => m.id === moduleId) ?? null
}

export function getDay(dayId: string): Day | null {
  return allModules.flatMap(m => m.days).find(d => d.id === dayId) ?? null
}

/** Módulos abiertos: todos hasta el nivel actual, incluido. */
export function getModules(enrollment: Enrollment): Module[] {
  const current = LEVELS.indexOf(enrollment.currentLevel)
  return allModules.filter(
    m => m.language === enrollment.language && LEVELS.indexOf(m.level) <= current,
  )
}

/**
 * Estado de cada día. Lo guardado manda; lo demás se deduce: en niveles ya
 * superados todo está abierto, y en el actual se abre el primer día y el que
 * sigue a uno completado. Con tareas pendientes no se abre ningún día nuevo:
 * solo se pueden repasar o terminar los ya empezados.
 */
export function deriveDayStatuses(
  module: Module,
  currentLevel: CEFRLevel,
  saved: Record<string, ContentStatus | undefined>,
  pendingTasks = 0,
): Record<string, ContentStatus> {
  const position = LEVELS.indexOf(module.level) - LEVELS.indexOf(currentLevel)
  const result: Record<string, ContentStatus> = {}
  let previousDone = true

  for (const day of module.days) {
    const status = saved[day.id]
    if (position > 0) result[day.id] = 'locked'
    else if (status && status !== 'locked') result[day.id] = status
    else result[day.id] = (position < 0 || previousDone) && pendingTasks === 0 ? 'available' : 'locked'
    previousDone = result[day.id] === 'completed'
  }
  return result
}
