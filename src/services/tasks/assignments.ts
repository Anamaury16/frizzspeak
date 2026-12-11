import type { CEFRLevel, TaskType } from '../../types'
import { READINGS, readingFor } from './readings'

// Tareas de cada día: canciones en los días impares y lecturas propias en los
// pares. Canciones conocidas, de letra clara y sin lenguaje explícito.

interface Song { title: string; artist: string; about: string }

const SONGS: Record<CEFRLevel, Record<number, Song>> = {
  A1: {
    1: { title: 'Hello, Goodbye', artist: 'The Beatles', about: 'saludos y despedidas' },
    3: { title: 'Count on Me', artist: 'Bruno Mars', about: 'la amistad y la familia' },
    5: { title: 'Just the Way You Are', artist: 'Bruno Mars', about: 'cómo es una persona' },
  },
  A2: {
    1: { title: 'Yesterday', artist: 'The Beatles', about: 'el pasado' },
    3: { title: 'Someone Like You', artist: 'Adele', about: 'recuerdos y comparaciones' },
    5: { title: '9 to 5', artist: 'Dolly Parton', about: 'el trabajo' },
  },
  B1: {
    1: { title: 'Viva la Vida', artist: 'Coldplay', about: 'el poder y el cambio' },
    3: { title: 'Hall of Fame', artist: 'The Script ft. will.i.am', about: 'metas y motivación' },
    5: { title: 'Lean on Me', artist: 'Bill Withers', about: 'ayudarse en equipo' },
  },
  B2: {
    1: { title: 'Paperback Writer', artist: 'The Beatles', about: 'escribir y publicar' },
    3: { title: 'Fast Car', artist: 'Tracy Chapman', about: 'ambiciones y decisiones' },
    5: { title: 'Imagine', artist: 'John Lennon', about: 'convencer con una idea' },
  },
  C1: {
    1: { title: 'Englishman in New York', artist: 'Sting', about: 'identidad y cultura' },
    3: { title: 'Bohemian Rhapsody', artist: 'Queen', about: 'lenguaje figurado' },
    5: { title: "The Times They Are A-Changin'", artist: 'Bob Dylan', about: 'retórica y cambio social' },
  },
}

const SONG_QUESTIONS: Record<CEFRLevel, string> = {
  A1: 'Is the song happy or sad? What is it about? Write 2 or 3 short sentences and one word you understood.',
  A2: 'What is the song about? How does the singer feel? Which line do you like, and why?',
  B1: 'Explain what the song is about, how the singer feels and what message it gives.',
  B2: 'Explain the story or message of the song and give your opinion about it, with examples from the lyrics.',
  C1: 'Analyse the song: its main message, the images or metaphors it uses, and why it still matters today.',
}

const READING_MINUTES: Record<CEFRLevel, number> = { A1: 10, A2: 10, B1: 15, B2: 15, C1: 20 }

/** Palabras mínimas de la respuesta, según el nivel. */
export const MIN_ANSWER_WORDS: Record<CEFRLevel, number> = { A1: 12, A2: 25, B1: 40, B2: 60, C1: 80 }

export interface TaskTemplate {
  type: TaskType
  kind: 'song' | 'article'
  title: string
  artist?: string
  platform: string
  url?: string
  durationMinutes: number
  instructions: string
  question: string
}

export function taskFor(level: CEFRLevel, dayNumber: number): TaskTemplate {
  const song = SONGS[level][dayNumber]
  if (song) {
    return {
      type: 'song',
      kind: 'song',
      title: song.title,
      artist: song.artist,
      platform: 'YouTube',
      url: `https://www.youtube.com/results?search_query=${encodeURIComponent(`${song.artist} ${song.title} lyrics`)}`,
      durationMinutes: 10,
      instructions: `Escucha la canción dos veces siguiendo la letra: es sobre ${song.about}. Después responde la pregunta en inglés.`,
      question: SONG_QUESTIONS[level],
    }
  }
  const reading = READINGS[level][dayNumber] ?? READINGS[level][6]
  return {
    type: 'article',
    kind: 'article',
    title: reading.title,
    platform: `${reading.genre} de FrizzSpeak`,
    durationMinutes: READING_MINUTES[level],
    instructions: level === 'A1'
      ? 'Lee el texto con calma y escúchalo si quieres. No tienes que entender todas las palabras. Después responde la pregunta en inglés.'
      : 'Lee el texto, escúchalo si quieres, y responde la pregunta en inglés con tus propias palabras.',
    question: reading.question,
  }
}

/** Resumen verificado de cada canción, para que la IA compare la respuesta. */
const REFERENCES: Record<string, string> = {
  "Hello, Goodbye": "A cheerful song built on opposites: one person says goodbye, yes, stop or high, and the singer answers hello, no, go or low. It is about two people who never agree.",
  "Count on Me": "A happy song about friendship: the singer promises a friend that he will always be there for them, for example if they are lost at sea or cannot sleep at night.",
  "Just the Way You Are": "A love song in which the singer describes a woman's eyes, hair, laugh and smile and tells her she is amazing and perfect just the way she is.",
  "Yesterday": "A sad, nostalgic song about a man who misses yesterday, when his troubles seemed far away. His partner left suddenly, without saying why, and he wishes he could go back.",
  "Someone Like You": "A sad song about a woman who finds out that her former partner is now married and settled. She accepts it, remembers their past and wishes to find someone like him.",
  "9 to 5": "An energetic song about working in an office from nine to five for little money and little respect, while dreaming of a better life.",
  "Viva la Vida": "A song sung by a former king who used to rule the world. Now he has lost his power and sweeps the streets, and he reflects on how quickly everything changed.",
  "Hall of Fame": "A motivational song saying that anyone can be a champion, a teacher, a leader or a hero if they believe in themselves and keep working hard.",
  "Lean on Me": "A soulful song about friends supporting each other: when you are not strong or you have problems, you can lean on me and I will help you carry on.",
  "Paperback Writer": "A song written like a letter from a man who wants to become a paperback writer. He describes his novel and asks a publisher to read it.",
  "Fast Car": "A story song about a young woman who works in a convenience store and looks after her father. She dreams of escaping poverty in her partner's fast car, but life does not change as she hoped.",
  "Imagine": "A peaceful song asking listeners to imagine a world with no countries, no religion and no possessions, where all people live together in peace.",
  "Englishman in New York": "A song about an Englishman living in New York who feels like a legal alien. It is about being yourself, keeping your manners and not changing to fit in.",
  "Bohemian Rhapsody": "A dramatic, opera-like song in which a young man confesses to his mother that he has killed a man, then faces judgement and his own fate.",
  "The Times They Are A-Changin'": "A 1960s protest song warning politicians, writers and parents that society is changing quickly and that the old ways are disappearing.",
}

/** Lo que la IA usa para revisar: el resumen de la canción o el texto completo de la lectura. */
export function referenceFor(title: string): string | undefined {
  return REFERENCES[title] ?? readingFor(title)?.text
}
