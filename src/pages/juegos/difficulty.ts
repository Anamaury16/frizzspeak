import type { CEFRLevel, GameId } from '../../types'

// Todo lo que cambia de un nivel a otro en los juegos: ritmo, vidas y contenido.

export interface Difficulty {
  /** Segundos de Word Rush. */
  rushSeconds: number
  /** Intentos fallidos permitidos en Hangman, y si la primera letra viene puesta. */
  hangmanLives: number
  hangmanFirstLetter: boolean
  /** Intentos tras los que Wordle muestra la traducción; 0 = desde el principio. */
  wordleHintAfter: number
  /** Casillas del bingo, palabras de más y velocidad de lectura. */
  bingoCard: 6 | 9
  bingoExtra: number
  speechRate: number
  /** Cantidad de palabras de las oraciones por ordenar. */
  sentenceWords: [min: number, max: number]
  phrasalOptions: 3 | 4
  escapeMinutes: number
  bossHits: number
  bossHearts: number
}

export const DIFFICULTY: Record<CEFRLevel, Difficulty> = {
  A1: {
    rushSeconds: 90, hangmanLives: 8, hangmanFirstLetter: true, wordleHintAfter: 0,
    bingoCard: 6, bingoExtra: 2, speechRate: 0.9, sentenceWords: [3, 6], phrasalOptions: 3,
    escapeMinutes: 15, bossHits: 4, bossHearts: 4,
  },
  A2: {
    rushSeconds: 75, hangmanLives: 7, hangmanFirstLetter: true, wordleHintAfter: 2,
    bingoCard: 9, bingoExtra: 2, speechRate: 1, sentenceWords: [5, 8], phrasalOptions: 3,
    escapeMinutes: 15, bossHits: 5, bossHearts: 4,
  },
  B1: {
    rushSeconds: 60, hangmanLives: 6, hangmanFirstLetter: false, wordleHintAfter: 4,
    bingoCard: 9, bingoExtra: 3, speechRate: 1, sentenceWords: [5, 10], phrasalOptions: 4,
    escapeMinutes: 12, bossHits: 6, bossHearts: 3,
  },
  B2: {
    rushSeconds: 50, hangmanLives: 6, hangmanFirstLetter: false, wordleHintAfter: 5,
    bingoCard: 9, bingoExtra: 4, speechRate: 1.05, sentenceWords: [7, 12], phrasalOptions: 4,
    escapeMinutes: 10, bossHits: 6, bossHearts: 3,
  },
  C1: {
    rushSeconds: 45, hangmanLives: 5, hangmanFirstLetter: false, wordleHintAfter: 5,
    bingoCard: 9, bingoExtra: 5, speechRate: 1.1, sentenceWords: [7, 14], phrasalOptions: 4,
    escapeMinutes: 10, bossHits: 7, bossHearts: 3,
  },
}

/** Orden de la lista de juegos, de lo más sencillo a lo más exigente. */
export const GAME_STEPS: { title: string; hint: string; games: GameId[] }[] = [
  {
    title: '1. Calentamiento', hint: 'Reconoce palabras sueltas',
    games: ['listening_bingo', 'hangman', 'word_rush', 'stress_hunter', 'number_dictation'],
  },
  {
    title: '2. Práctica', hint: 'Combina palabras y arma frases',
    games: ['definition_match', 'category_sort', 'collocation_match', 'sentence_builder', 'wordle', 'phrasal_verb_builder'],
  },
  {
    title: '3. Reto', hint: 'Usa todo lo que sabes de tu nivel',
    games: ['grammar_snap', 'story_order', 'error_detective', 'escape_room', 'boss_battle'],
  },
]

// ─── Wordle ───────────────────────────────────────────────────────────────────

export const WORDLE_WORDS: Record<CEFRLevel, [word: string, translation: string][]> = {
  A1: [
    ['HOUSE', 'casa'], ['WATER', 'agua'], ['BREAD', 'pan'], ['GREEN', 'verde'], ['HAPPY', 'feliz'], ['MUSIC', 'música'],
    ['NIGHT', 'noche'], ['PHONE', 'teléfono'], ['TABLE', 'mesa'], ['CHAIR', 'silla'], ['APPLE', 'manzana'], ['TODAY', 'hoy'],
    ['WOMAN', 'mujer'], ['SEVEN', 'siete'], ['BLACK', 'negro'], ['WHITE', 'blanco'], ['SMALL', 'pequeño'], ['DRINK', 'beber'],
  ],
  A2: [
    ['TRAIN', 'tren'], ['BEACH', 'playa'], ['MONTH', 'mes'], ['EARLY', 'temprano'], ['CLEAN', 'limpio'], ['LEARN', 'aprender'],
    ['SLEEP', 'dormir'], ['HEART', 'corazón'], ['MONEY', 'dinero'], ['CHEAP', 'barato'], ['HEAVY', 'pesado'], ['VISIT', 'visitar'],
    ['ANGRY', 'enojado'], ['BROKE', 'rompió'], ['SPEAK', 'hablar'], ['STORE', 'tienda'],
  ],
  B1: [
    ['AGREE', 'estar de acuerdo'], ['AVOID', 'evitar'], ['CHIEF', 'jefe'], ['DRAFT', 'borrador'], ['EVENT', 'evento'],
    ['GOODS', 'mercancía'], ['ISSUE', 'problema'], ['OFFER', 'oferta'], ['REACH', 'alcanzar'], ['REPLY', 'responder'],
    ['SHARE', 'compartir'], ['SKILL', 'habilidad'], ['TRUST', 'confianza'], ['WASTE', 'desperdiciar'],
  ],
  B2: [
    ['AWARE', 'consciente'], ['BLAME', 'culpar'], ['CLAIM', 'afirmar'], ['DENSE', 'denso'], ['ETHIC', 'ética'],
    ['GRASP', 'comprender'], ['IMPLY', 'insinuar'], ['MERGE', 'fusionar'], ['PROVE', 'demostrar'], ['RANGE', 'gama'],
    ['SCOPE', 'alcance'], ['TREND', 'tendencia'], ['VALID', 'válido'], ['VAGUE', 'impreciso'],
  ],
  C1: [
    ['ADEPT', 'experto'], ['BLUNT', 'directo, sin tacto'], ['CEASE', 'cesar'], ['ELUDE', 'eludir'], ['FEIGN', 'fingir'],
    ['HINGE', 'depender de'], ['KNACK', 'don, facilidad'], ['LOFTY', 'elevado'], ['PIVOT', 'cambiar de rumbo'], ['QUELL', 'sofocar'],
    ['SCANT', 'escaso'], ['STARK', 'crudo, marcado'], ['TACIT', 'tácito'], ['WIELD', 'ejercer, blandir'],
  ],
}

// ─── Phrasal verbs ────────────────────────────────────────────────────────────

export interface PhrasalVerb {
  verb: string
  correct: string
  meaning: string
  wrong: [string, string, string]
}

const phrasal = (verb: string, correct: string, meaning: string, ...wrong: [string, string, string]): PhrasalVerb =>
  ({ verb, correct, meaning, wrong })

export const PHRASAL_VERBS: Record<CEFRLevel, PhrasalVerb[]> = {
  A1: [
    phrasal('WAKE', 'UP', 'despertarse', 'IN', 'TO', 'AT'),
    phrasal('GET', 'UP', 'levantarse de la cama', 'DOWN', 'TO', 'IN'),
    phrasal('SIT', 'DOWN', 'sentarse', 'OFF', 'TO', 'OUT'),
    phrasal('STAND', 'UP', 'ponerse de pie', 'DOWN', 'TO', 'IN'),
    phrasal('TURN', 'ON', 'encender', 'OFF', 'TO', 'AT'),
    phrasal('TURN', 'OFF', 'apagar', 'ON', 'TO', 'AT'),
    phrasal('COME', 'IN', 'entrar', 'OUT', 'OFF', 'AT'),
    phrasal('PUT', 'ON', 'ponerse (ropa)', 'OFF', 'AT', 'OUT'),
  ],
  A2: [
    phrasal('LOOK', 'FOR', 'buscar', 'AT', 'AFTER', 'UP'),
    phrasal('LOOK', 'AFTER', 'cuidar a alguien', 'FOR', 'AT', 'UP'),
    phrasal('TAKE', 'OFF', 'quitarse (ropa)', 'ON', 'UP', 'IN'),
    phrasal('FIND', 'OUT', 'averiguar', 'UP', 'OFF', 'DOWN'),
    phrasal('PICK', 'UP', 'recoger', 'DOWN', 'IN', 'AT'),
    phrasal('GROW', 'UP', 'crecer, hacerse adulto', 'ON', 'OFF', 'DOWN'),
    phrasal('COME', 'BACK', 'regresar', 'OVER', 'UP', 'OFF'),
    phrasal('GIVE', 'UP', 'rendirse, dejar de intentar', 'BACK', 'OFF', 'AWAY'),
  ],
  B1: [
    phrasal('RUN', 'OUT OF', 'quedarse sin algo', 'INTO', 'OVER', 'AWAY'),
    phrasal('SET', 'UP', 'montar, establecer', 'OUT', 'OFF', 'BACK'),
    phrasal('PUT', 'OFF', 'posponer', 'ON', 'OUT', 'UP'),
    phrasal('CALL', 'OFF', 'cancelar', 'BACK', 'ON', 'UP'),
    phrasal('DEAL', 'WITH', 'encargarse de, tratar con', 'IN', 'OUT', 'ON'),
    phrasal('TURN', 'DOWN', 'rechazar', 'UP', 'OVER', 'ON'),
    phrasal('GET', 'ALONG WITH', 'llevarse bien con', 'OVER', 'AWAY WITH', 'INTO'),
    phrasal('LOOK', 'FORWARD TO', 'esperar con ganas', 'UP TO', 'DOWN ON', 'INTO'),
  ],
  B2: [
    phrasal('COME', 'UP WITH', 'idear, proponer', 'DOWN WITH', 'ACROSS', 'ALONG'),
    phrasal('CARRY', 'OUT', 'llevar a cabo', 'ON', 'OVER', 'OFF'),
    phrasal('POINT', 'OUT', 'señalar, hacer notar', 'ON', 'OVER', 'OFF'),
    phrasal('BRING', 'UP', 'mencionar un tema', 'DOWN', 'OFF', 'ALONG'),
    phrasal('TAKE', 'OVER', 'asumir el control', 'AFTER', 'OFF', 'IN'),
    phrasal('FALL', 'THROUGH', 'fracasar (un plan)', 'BEHIND', 'FOR', 'OUT'),
    phrasal('KEEP', 'UP WITH', 'seguir el ritmo de', 'AWAY FROM', 'OFF', 'TO'),
    phrasal('RULE', 'OUT', 'descartar', 'OVER', 'IN', 'UP'),
  ],
  C1: [
    phrasal('IRON', 'OUT', 'resolver pequeños problemas', 'OFF', 'OVER', 'DOWN'),
    phrasal('PHASE', 'OUT', 'retirar gradualmente', 'IN', 'OFF', 'OVER'),
    phrasal('BOIL', 'DOWN TO', 'reducirse a', 'OVER', 'UP', 'AWAY'),
    phrasal('GLOSS', 'OVER', 'pasar por alto, restar importancia', 'OUT', 'OFF', 'UP'),
    phrasal('STEP', 'DOWN', 'dimitir', 'IN', 'UP', 'OVER'),
    phrasal('DRAW', 'UP', 'redactar (un contrato)', 'OUT', 'ON', 'IN'),
    phrasal('WATER', 'DOWN', 'suavizar, diluir', 'OUT', 'OFF', 'OVER'),
    phrasal('ZERO', 'IN ON', 'centrarse en', 'OUT', 'OFF', 'UP TO'),
  ],
}
