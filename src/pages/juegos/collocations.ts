import type { CEFRLevel } from '../../types'

export interface CollocationPair {
  verb: string
  noun: string
  translation: string
}

// Lista fija y no generada: dentro de cada grupo ningún verbo combina de forma
// natural con la palabra de otro, para que cada pareja tenga una sola respuesta.

const BASIC: [string, string, string][] = [
  ['make', 'a mistake', 'cometer un error'], ['make', 'an effort', 'hacer un esfuerzo'],
  ['do', 'homework', 'hacer la tarea'], ['do', 'the laundry', 'lavar la ropa'],
  ['take', 'a photo', 'tomar una foto'],
  ['have', 'fun', 'divertirse'],
  ['pay', 'attention', 'prestar atención'], ['pay', 'the bill', 'pagar la cuenta'],
  ['tell', 'the truth', 'decir la verdad'], ['tell', 'a lie', 'decir una mentira'],
  ['go', 'shopping', 'ir de compras'],
  ['break', 'the law', 'infringir la ley'],
  ['keep', 'calm', 'mantener la calma'],
  ['ride', 'a bike', 'montar en bicicleta'], ['ride', 'a horse', 'montar a caballo'],
  ['wear', 'glasses', 'usar gafas'],
  ['play', 'the guitar', 'tocar la guitarra'], ['play', 'chess', 'jugar ajedrez'],
  ['say', 'goodbye', 'despedirse'],
]

const ADVANCED: [string, string, string][] = [
  ['raise', 'awareness', 'crear conciencia'],
  ['draw', 'a conclusion', 'sacar una conclusión'],
  ['meet', 'a deadline', 'cumplir un plazo'],
  ['run', 'a business', 'dirigir un negocio'],
  ['gain', 'experience', 'ganar experiencia'],
  ['hold', 'a grudge', 'guardar rencor'],
  ['solve', 'a puzzle', 'resolver un acertijo'],
  ['file', 'a complaint', 'presentar una queja'],
  ['seek', 'advice', 'buscar consejo'],
  ['break', 'the news', 'dar la noticia'],
  ['lose', 'patience', 'perder la paciencia'],
  ['earn', 'a living', 'ganarse la vida'],
  ['pose', 'a threat', 'representar una amenaza'],
  ['play', 'a role', 'desempeñar un papel'],
  ['shed', 'light', 'arrojar luz'],
]

export function collocationsFor(level: CEFRLevel): CollocationPair[] {
  const list = level === 'A1' || level === 'A2' ? BASIC : ADVANCED
  return list.map(([verb, noun, translation]) => ({ verb, noun, translation }))
}
