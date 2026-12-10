// El contenido que genera la IA se guarda en el navegador mientras el día está a
// medias: al volver se retoma la misma clase y no se gasta cuota otra vez.

const key = (enrollmentId: string, dayId: string) => `clase-ia:${enrollmentId}:${dayId}`

export function readLessonCache<T>(enrollmentId: string, dayId: string): Map<number, T> {
  try {
    const raw = localStorage.getItem(key(enrollmentId, dayId))
    return new Map(raw ? (JSON.parse(raw) as [number, T][]) : [])
  } catch {
    return new Map()
  }
}

export function writeLessonCache<T>(enrollmentId: string, dayId: string, content: Map<number, T>): void {
  try {
    localStorage.setItem(key(enrollmentId, dayId), JSON.stringify([...content]))
  } catch {
    // Sin espacio o almacenamiento bloqueado: la clase sigue, solo no se guarda.
  }
}

export function clearLessonCache(enrollmentId: string, dayId: string): void {
  try {
    localStorage.removeItem(key(enrollmentId, dayId))
  } catch {
    // Igual que arriba.
  }
}
