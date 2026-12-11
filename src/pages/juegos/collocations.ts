import type { CEFRLevel } from '../../types'

export interface CollocationPair {
  verb: string
  noun: string
  translation: string
}

// Lista fija y no generada: dentro de cada nivel ningún verbo combina de forma
// natural con la palabra de otro, para que cada pareja tenga una sola respuesta.
const PAIRS: Record<CEFRLevel, [verb: string, noun: string, translation: string][]> = {
  A1: [
    ['drink', 'water', 'beber agua'], ['eat', 'breakfast', 'desayunar'], ['take', 'a photo', 'tomar una foto'],
    ['open', 'the door', 'abrir la puerta'], ['watch', 'TV', 'ver televisión'], ['brush', 'your teeth', 'cepillarse los dientes'],
    ['ride', 'a bike', 'montar en bicicleta'], ['go', 'home', 'ir a casa'], ['play', 'the guitar', 'tocar la guitarra'],
    ['drive', 'a car', 'conducir un carro'],
  ],
  A2: [
    ['make', 'a mistake', 'cometer un error'], ['do', 'homework', 'hacer la tarea'], ['do', 'the laundry', 'lavar la ropa'],
    ['have', 'fun', 'divertirse'], ['pay', 'the bill', 'pagar la cuenta'], ['tell', 'a lie', 'decir una mentira'],
    ['go', 'shopping', 'ir de compras'], ['keep', 'calm', 'mantener la calma'], ['wear', 'glasses', 'usar gafas'],
    ['play', 'chess', 'jugar ajedrez'], ['say', 'goodbye', 'despedirse'], ['ride', 'a horse', 'montar a caballo'],
  ],
  B1: [
    ['meet', 'a deadline', 'cumplir un plazo'], ['solve', 'a problem', 'resolver un problema'], ['keep', 'a promise', 'cumplir una promesa'],
    ['gain', 'experience', 'ganar experiencia'], ['follow', 'instructions', 'seguir instrucciones'], ['reach', 'a conclusion', 'llegar a una conclusión'],
    ['run', 'a business', 'dirigir un negocio'], ['catch', 'a cold', 'resfriarse'], ['pay', 'a compliment', 'hacer un cumplido'],
    ['break', 'the law', 'infringir la ley'],
  ],
  B2: [
    ['raise', 'awareness', 'crear conciencia'], ['draw', 'a conclusion', 'sacar una conclusión'], ['file', 'a complaint', 'presentar una queja'],
    ['seek', 'advice', 'buscar consejo'], ['break', 'the news', 'dar la noticia'], ['lose', 'patience', 'perder la paciencia'],
    ['earn', 'a living', 'ganarse la vida'], ['hold', 'a grudge', 'guardar rencor'], ['conduct', 'research', 'realizar una investigación'],
    ['launch', 'a product', 'lanzar un producto'],
  ],
  C1: [
    ['pose', 'a threat', 'representar una amenaza'], ['play', 'a role', 'desempeñar un papel'], ['shed', 'light', 'arrojar luz'],
    ['foot', 'the bill', 'correr con los gastos'], ['wreak', 'havoc', 'causar estragos'], ['exert', 'pressure', 'ejercer presión'],
    ['forge', 'an alliance', 'forjar una alianza'], ['reap', 'the rewards', 'cosechar los frutos'], ['strike', 'a balance', 'encontrar un equilibrio'],
    ['lay', 'the groundwork', 'sentar las bases'],
  ],
}

export function collocationsFor(level: CEFRLevel): CollocationPair[] {
  return PAIRS[level].map(([verb, noun, translation]) => ({ verb, noun, translation }))
}
