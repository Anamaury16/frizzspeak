import type { CEFRLevel, TaskType } from '../../types'

// Tareas de cada día: canciones en los días impares y artículos en los pares.
// Canciones conocidas, de letra clara y sin lenguaje explícito. Los artículos son
// de Wikipedia, cuyas direcciones no cambian: en inglés sencillo hasta A2.

interface Song { title: string; artist: string; about: string }
interface Article { title: string; wiki: 'simple' | 'en'; page: string }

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

const ARTICLES: Record<CEFRLevel, Record<number, Article>> = {
  A1: {
    2: { title: 'Nationality', wiki: 'simple', page: 'Nationality' },
    4: { title: 'Habit', wiki: 'simple', page: 'Habit' },
    6: { title: 'English language', wiki: 'simple', page: 'English_language' },
  },
  A2: {
    2: { title: 'Vacation', wiki: 'simple', page: 'Vacation' },
    4: { title: 'Health', wiki: 'simple', page: 'Health' },
    6: { title: 'Employment', wiki: 'simple', page: 'Employment' },
  },
  B1: {
    2: { title: 'Email', wiki: 'simple', page: 'Email' },
    4: { title: 'Negotiation', wiki: 'en', page: 'Negotiation' },
    6: { title: 'Teamwork', wiki: 'en', page: 'Teamwork' },
  },
  B2: {
    2: { title: 'Debate', wiki: 'en', page: 'Debate' },
    4: { title: 'Cross-cultural communication', wiki: 'en', page: 'Cross-cultural_communication' },
    6: { title: 'Persuasion', wiki: 'en', page: 'Persuasion' },
  },
  C1: {
    2: { title: 'Peer review', wiki: 'en', page: 'Peer_review' },
    4: { title: 'Diplomacy', wiki: 'en', page: 'Diplomacy' },
    6: { title: 'Rhetoric', wiki: 'en', page: 'Rhetoric' },
  },
}

const SONG_QUESTIONS: Record<CEFRLevel, string> = {
  A1: 'Is the song happy or sad? What is it about? Write 2 or 3 short sentences and one word you understood.',
  A2: 'What is the song about? How does the singer feel? Which line do you like, and why?',
  B1: 'Explain what the song is about, how the singer feels and what message it gives.',
  B2: 'Explain the story or message of the song and give your opinion about it, with examples from the lyrics.',
  C1: 'Analyse the song: its main message, the images or metaphors it uses, and why it still matters today.',
}

const ARTICLE_QUESTIONS: Record<CEFRLevel, string> = {
  A1: 'What is the article about? Write 2 or 3 short sentences and one thing you learned.',
  A2: 'What is the main idea of the article? Write two facts you learned.',
  B1: 'Summarise the main idea in your own words and say what you found most interesting.',
  B2: 'Summarise the key ideas and explain how they relate to your own experience.',
  C1: 'Write a short critical summary: the main argument, and one point you agree or disagree with, and why.',
}

const READ_SCOPE: Record<CEFRLevel, string> = {
  A1: 'Lee solo el primer párrafo. No tienes que entender todas las palabras.',
  A2: 'Lee la primera parte del artículo.',
  B1: 'Lee la introducción del artículo.',
  B2: 'Lee la introducción y una sección que te interese.',
  C1: 'Lee la introducción y una sección que te interese.',
}

/** Palabras mínimas de la respuesta, según el nivel. */
export const MIN_ANSWER_WORDS: Record<CEFRLevel, number> = { A1: 12, A2: 25, B1: 40, B2: 60, C1: 80 }

export interface TaskTemplate {
  type: TaskType
  kind: 'song' | 'article'
  title: string
  artist?: string
  platform: string
  url: string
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
  const article = ARTICLES[level][dayNumber] ?? ARTICLES[level][6]
  return {
    type: 'article',
    kind: 'article',
    title: article.title,
    platform: article.wiki === 'simple' ? 'Wikipedia en inglés sencillo' : 'Wikipedia',
    url: `https://${article.wiki}.wikipedia.org/wiki/${article.page}`,
    durationMinutes: 15,
    instructions: `${READ_SCOPE[level]} Después responde la pregunta en inglés, con tus propias palabras.`,
    question: ARTICLE_QUESTIONS[level],
  }
}

/** Resumen verificado de cada canción y artículo, para que la IA compare la respuesta. */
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
  "Nationality": "Nationality is the legal relationship between a person and a country. People usually get it from the country where they were born or from their parents.",
  "Habit": "A habit is something a person does regularly, often without thinking about it. Habits can be good or bad, and they can be learned or changed.",
  "English language": "English is a language that started in England and is now spoken all over the world, as a first language by many people and as a second language by many more.",
  "Vacation": "A vacation is a period of time away from work or school, often used to travel, rest or spend time with family.",
  "Health": "Health is the condition of the body and mind. It includes physical, mental and social well-being, not only the absence of illness.",
  "Employment": "Employment is a relationship in which a person works for an employer and receives money in exchange, usually under a contract.",
  "Email": "Email is a way to send digital messages between people using computers and networks. It has been used since the 1960s and 1970s and is now used by billions of people.",
  "Negotiation": "Negotiation is a dialogue between two or more parties to reach an agreement, solve a problem or find a beneficial outcome.",
  "Teamwork": "Teamwork is the collaborative effort of a group of people to achieve a common goal or complete a task in an effective way.",
  "Debate": "Debate is a structured discussion in which people present arguments for and against a topic, often following rules, as in politics or competitions.",
  "Cross-cultural communication": "Cross-cultural communication studies how people from different cultural backgrounds communicate, and the misunderstandings and challenges that can appear.",
  "Persuasion": "Persuasion is the process of trying to change people's beliefs, attitudes or behaviour through communication, using arguments, emotions or credibility.",
  "Peer review": "Peer review is the evaluation of work, especially scientific research, by other experts in the same field before it is published, to check its quality.",
  "Diplomacy": "Diplomacy is the practice of negotiating and managing relations between countries or groups, usually through official representatives called diplomats.",
  "Rhetoric": "Rhetoric is the art of persuasion through speaking and writing. It has been studied since ancient Greece, where Aristotle described its main methods.",
}

export function referenceFor(title: string): string | undefined {
  return REFERENCES[title]
}
