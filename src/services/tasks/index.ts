import { supabase } from '../../lib/supabase'
import type { CEFRLevel, Day, Task, TaskStatus, TaskType } from '../../types'

function mapTask(row: Record<string, unknown>): Task {
  return {
    id: row.id as string,
    enrollmentId: row.enrollment_id as string,
    dayId: row.day_id as string,
    type: row.type as TaskType,
    title: row.title as string,
    artist: (row.artist as string | null) ?? undefined,
    platform: row.platform as string,
    url: (row.url as string | null) ?? undefined,
    durationMinutes: row.duration_minutes as number,
    level: row.level as CEFRLevel,
    instructions: row.instructions as string,
    wordsToFind: (row.words_to_find as string[]) ?? [],
    verificationNote: row.verification_note as string,
    status: row.status as TaskStatus,
    completedAt: (row.completed_at as string | null) ?? undefined,
    userNotes: (row.user_notes as string | null) ?? undefined,
    verificationResult: (row.verification_result as string | null) ?? undefined,
    assignedAt: row.assigned_at as string,
  }
}

export async function getTasks(enrollmentId: string, status?: TaskStatus): Promise<Task[]> {
  let query = supabase
    .from('tasks')
    .select('*')
    .eq('enrollment_id', enrollmentId)
    .order('assigned_at', { ascending: false })

  if (status) query = query.eq('status', status)

  const { data, error } = await query
  if (error) throw new Error(error.message)
  return (data ?? []).map(mapTask)
}

export async function getTask(taskId: string): Promise<Task | null> {
  const { data } = await supabase.from('tasks').select('*').eq('id', taskId).maybeSingle()
  return data ? mapTask(data) : null
}

export async function markTaskDone(taskId: string, notes: string): Promise<Task> {
  const { data, error } = await supabase
    .from('tasks')
    .update({
      status: 'completed',
      completed_at: new Date().toISOString(),
      user_notes: notes,
      verification_result: '¡Buen trabajo! Tu compromiso ha sido registrado. Sigue practicando.',
    })
    .eq('id', taskId)
    .select()
    .single()

  if (error) throw new Error(error.message)
  return mapTask(data)
}

// ─── Asignación automática ────────────────────────────────────────────────────

interface Assignment {
  type: TaskType
  platform: string
  minutes: number
  title: (topic: string) => string
  url: (query: string) => string
  query: (topic: string, level: CEFRLevel) => string
  instructions: string
}

const youtube = (q: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`

// Se enlaza a una búsqueda y no a un contenido concreto, que podría desaparecer.
const ASSIGNMENTS: Assignment[] = [
  {
    type: 'video', platform: 'YouTube', minutes: 10, url: youtube,
    title: topic => `Mira un video sobre: ${topic}`,
    query: (topic, level) => `learn English ${level} ${topic}`,
    instructions: 'Elige un video corto de la búsqueda. Míralo una vez sin pausas y otra anotando las palabras que reconozcas.',
  },
  {
    type: 'podcast', platform: 'YouTube', minutes: 15, url: youtube,
    title: topic => `Escucha un podcast sobre: ${topic}`,
    query: (topic, level) => `easy English podcast ${level} ${topic}`,
    instructions: 'Escucha unos 10 minutos sin leer subtítulos. Después repite la parte que menos entendiste.',
  },
  {
    type: 'article', platform: 'Wikipedia en inglés sencillo', minutes: 10,
    url: q => `https://simple.wikipedia.org/w/index.php?search=${encodeURIComponent(q)}`,
    title: topic => `Lee un artículo sobre: ${topic}`,
    query: topic => topic,
    instructions: 'Abre un artículo que te interese y lee los dos primeros párrafos. Subraya lo que no entiendas y búscalo después.',
  },
  {
    type: 'song', platform: 'YouTube', minutes: 8, url: youtube,
    title: () => 'Escucha una canción en inglés con letra',
    query: (_topic, level) => `English songs with lyrics for ${level} learners`,
    instructions: 'Elige una canción que te guste. Escúchala primero sin leer y luego siguiendo la letra.',
  },
]

/** Deja una tarea al terminar un día. Si ese día ya dio una, no hace nada. */
export async function assignDayTask(enrollmentId: string, day: Day, level: CEFRLevel, words: string[]): Promise<void> {
  const { count, error } = await supabase
    .from('tasks')
    .select('*', { count: 'exact', head: true })
    .eq('enrollment_id', enrollmentId)
    .eq('day_id', day.id)
  if (error) throw new Error(error.message)
  if (count) return

  const a = ASSIGNMENTS[(day.dayNumber - 1) % ASSIGNMENTS.length]
  const { error: insertError } = await supabase.from('tasks').insert({
    enrollment_id: enrollmentId,
    day_id: day.id,
    type: a.type,
    title: a.title(day.title),
    platform: a.platform,
    url: a.url(a.query(day.topic, level)),
    duration_minutes: a.minutes,
    level,
    instructions: a.instructions,
    words_to_find: words.slice(0, 6),
    verification_note: 'Escribe en inglés 2 o 3 frases sobre lo que viste o escuchaste.',
  })
  if (insertError) throw new Error(insertError.message)
}
