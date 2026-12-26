import type { CEFRLevel } from '../../types'

// Contenido de los juegos nuevos, distinto en cada nivel.

// ─── Conecta definiciones (todo en inglés) ────────────────────────────────────

export const DEFINITIONS: Record<CEFRLevel, [word: string, definition: string][]> = {
  A1: [
    ['teacher', 'a person who helps students learn'],
    ['kitchen', 'the room where you cook food'],
    ['breakfast', 'the first meal of the day'],
    ['doctor', 'a person who helps sick people'],
    ['bed', 'you sleep in it at night'],
    ['umbrella', 'you use it when it rains'],
    ['week', 'seven days'],
    ['hungry', 'when you want to eat'],
    ['sister', 'a girl with the same parents as you'],
    ['shoes', 'you wear them on your feet'],
    ['library', 'a place with many books'],
    ['cold', 'the opposite of hot'],
  ],
  A2: [
    ['airport', 'a place where planes arrive and leave'],
    ['neighbor', 'a person who lives next to you'],
    ['passport', 'a document you need to travel to other countries'],
    ['dentist', 'a doctor who looks after your teeth'],
    ['borrow', 'to take something and give it back later'],
    ['cheap', 'it does not cost much money'],
    ['luggage', 'the bags you take on a trip'],
    ['salary', 'the money you get for your job every month'],
    ['forget', 'to not remember something'],
    ['receipt', 'a piece of paper that shows what you paid'],
    ['crowded', 'full of people'],
    ['invite', 'to ask someone to come to an event'],
  ],
  B1: [
    ['deadline', 'the last day or time to finish something'],
    ['colleague', 'a person you work with'],
    ['reliable', 'someone you can trust to do what they promise'],
    ['postpone', 'to move an event to a later time'],
    ['attachment', 'a file you send together with an email'],
    ['negotiate', 'to discuss something to reach an agreement'],
    ['afford', 'to have enough money to pay for something'],
    ['experience', 'knowledge you get from doing something'],
    ['complain', 'to say that you are not happy with something'],
    ['achieve', 'to succeed in doing something difficult'],
    ['schedule', 'a plan of what will happen and when'],
    ['candidate', 'a person who applies for a job'],
  ],
  B2: [
    ['assumption', 'something you believe is true without proof'],
    ['reluctant', 'not willing to do something'],
    ['outcome', 'the final result of a process'],
    ['undermine', 'to make something gradually weaker'],
    ['feasible', 'possible to do in practice'],
    ['bias', 'an unfair preference for or against something'],
    ['thorough', 'done completely and with great care'],
    ['drawback', 'a disadvantage or problem'],
    ['commute', 'to travel regularly between home and work'],
    ['enhance', 'to improve the quality of something'],
    ['consistent', 'always behaving or happening in the same way'],
    ['overwhelmed', 'having too much to deal with'],
  ],
  C1: [
    ['ubiquitous', 'present or found everywhere'],
    ['meticulous', 'showing great attention to detail'],
    ['ambiguous', 'having more than one possible meaning'],
    ['pragmatic', 'dealing with problems in a practical way'],
    ['scrutinize', 'to examine something very carefully'],
    ['detrimental', 'causing harm or damage'],
    ['candid', 'honest and direct, even when it is uncomfortable'],
    ['mitigate', 'to make something less severe'],
    ['tenacious', 'refusing to give up easily'],
    ['ephemeral', 'lasting for a very short time'],
    ['eloquent', 'able to express ideas clearly and persuasively'],
    ['inevitable', 'certain to happen and impossible to avoid'],
  ],
}

// ─── Categorías ───────────────────────────────────────────────────────────────

export interface CategorySet {
  title: string
  groups: string[]
  items: [text: string, group: number][]
}

export const CATEGORIES: Record<CEFRLevel, CategorySet[]> = {
  A1: [
    {
      title: '¿Comida, ropa o animal?',
      groups: ['Food 🍎', 'Clothes 👕', 'Animals 🐶'],
      items: [['bread', 0], ['cheese', 0], ['rice', 0], ['apple', 0], ['shirt', 1], ['dress', 1], ['jacket', 1], ['socks', 1], ['horse', 2], ['cat', 2], ['bird', 2], ['cow', 2]],
    },
    {
      title: '¿"a" o "an"?',
      groups: ['a', 'an'],
      items: [['book', 0], ['car', 0], ['university', 0], ['house', 0], ['dog', 0], ['egg', 1], ['hour', 1], ['orange', 1], ['umbrella', 1], ['idea', 1]],
    },
  ],
  A2: [
    {
      title: '¿Pasado regular o irregular?',
      groups: ['Regular (-ed)', 'Irregular'],
      items: [['worked', 0], ['played', 0], ['studied', 0], ['visited', 0], ['watched', 0], ['went', 1], ['bought', 1], ['ate', 1], ['saw', 1], ['took', 1], ['wrote', 1], ['cooked', 0]],
    },
    {
      title: '¿Contable o incontable?',
      groups: ['Countable', 'Uncountable'],
      items: [['chair', 0], ['apple', 0], ['friend', 0], ['idea', 0], ['car', 0], ['water', 1], ['money', 1], ['rice', 1], ['information', 1], ['advice', 1], ['furniture', 1], ['bottle', 0]],
    },
  ],
  B1: [
    {
      title: '¿Va con "to" o con -ing?',
      groups: ['+ to (want to go)', '+ -ing (enjoy going)'],
      items: [['want', 0], ['decide', 0], ['hope', 0], ['need', 0], ['promise', 0], ['plan', 0], ['enjoy', 1], ['finish', 1], ['avoid', 1], ['mind', 1], ['suggest', 1], ['keep', 1]],
    },
    {
      title: '¿Present perfect o pasado simple?',
      groups: ['Present perfect', 'Past simple'],
      items: [['ever', 0], ['since 2020', 0], ['already', 0], ['yet', 0], ['just', 0], ['yesterday', 1], ['last year', 1], ['two days ago', 1], ['in 2015', 1], ['when I was a child', 1]],
    },
  ],
  B2: [
    {
      title: '¿Formal o informal?',
      groups: ['Formal', 'Informal'],
      items: [
        ['I would appreciate your help', 0], ['Kind regards', 0], ['Please find attached', 0], ['I regret to inform you', 0], ['Could you possibly…', 0],
        ['Cheers', 1], ['Gonna', 1], ['No worries', 1], ['Catch you later', 1], ['What\'s up?', 1],
      ],
    },
    {
      title: '¿Añadir una idea o contrastarla?',
      groups: ['Addition', 'Contrast'],
      items: [['moreover', 0], ['furthermore', 0], ['in addition', 0], ['besides', 0], ['what is more', 0], ['however', 1], ['nevertheless', 1], ['although', 1], ['whereas', 1], ['on the other hand', 1]],
    },
  ],
  C1: [
    {
      title: '¿Connotación positiva o negativa?',
      groups: ['Positive', 'Negative'],
      items: [
        ['frugal', 0], ['determined', 0], ['confident', 0], ['curious', 0], ['assertive', 0],
        ['stingy', 1], ['stubborn', 1], ['arrogant', 1], ['nosy', 1], ['pushy', 1],
      ],
    },
    {
      title: '¿Lenguaje prudente (hedging) o tajante?',
      groups: ['Hedging', 'Strong claim'],
      items: [
        ['It seems that', 0], ['arguably', 0], ['tends to', 0], ['may suggest', 0], ['to some extent', 0],
        ['undoubtedly', 1], ['it is clear that', 1], ['always', 1], ['proves that', 1], ['without question', 1],
      ],
    },
  ],
}

// ─── Grammar Snap ─────────────────────────────────────────────────────────────

/** [frase con ___, respuesta correcta, opciones incorrectas] */
export const SNAP: Record<CEFRLevel, [sentence: string, correct: string, wrong: string[]][]> = {
  A1: [
    ['She ___ a teacher.', 'is', ['are', 'am']],
    ['They ___ from Peru.', 'are', ['is', 'am']],
    ['I ___ happy today.', 'am', ['is', 'are']],
    ['He ___ coffee every day.', 'drinks', ['drink', 'drinking']],
    ['We ___ soccer on Sundays.', 'play', ['plays', 'playing']],
    ['___ she speak English?', 'Does', ['Do', 'Is']],
    ['I ___ like fish.', "don't", ["doesn't", 'not']],
    ['This is ___ apple.', 'an', ['a', 'the']],
    ['The party is ___ Friday.', 'on', ['in', 'at']],
    ['The class starts ___ 8 o\'clock.', 'at', ['in', 'on']],
    ['This is ___ book. (de ella)', 'her', ['she', 'his']],
    ['There ___ two cats in the house.', 'are', ['is', 'be']],
  ],
  A2: [
    ['Yesterday I ___ to the beach.', 'went', ['go', 'goes']],
    ['Did you ___ the movie?', 'see', ['saw', 'seen']],
    ['She ___ TV right now.', 'is watching', ['watches', 'watch']],
    ['I want ___ a new phone.', 'to buy', ['buy', 'buying']],
    ['How ___ money do you have?', 'much', ['many', 'lot']],
    ['How ___ brothers do you have?', 'many', ['much', 'lot']],
    ['My car is ___ than yours.', 'faster', ['more fast', 'fastest']],
    ['It\'s the ___ day of the year.', 'hottest', ['hotter', 'most hot']],
    ['You ___ see a doctor.', 'should', ['should to', 'shoulds']],
    ['We ___ visit Paris next summer.', 'are going to', ['going to', 'will to']],
    ['They ___ at home last night.', 'were', ['was', 'are']],
    ['There isn\'t ___ milk.', 'any', ['some', 'many']],
  ],
  B1: [
    ['I have lived here ___ 2019.', 'since', ['for', 'ago']],
    ['She has worked here ___ five years.', 'for', ['since', 'during']],
    ['___ you ever been to Japan?', 'Have', ['Did', 'Are']],
    ['I saw him two days ___.', 'ago', ['since', 'before']],
    ['If it rains, we ___ stay home.', 'will', ['would', 'are']],
    ['If I had money, I ___ travel.', 'would', ['will', 'can']],
    ['I enjoy ___ new languages.', 'learning', ['to learn', 'learn']],
    ['The report ___ written by Ana.', 'was', ['did', 'has']],
    ['I\'m interested ___ photography.', 'in', ['on', 'at']],
    ['He told me that he ___ tired.', 'was', ['is being', 'were']],
    ['You ___ wear a seatbelt. It\'s the law.', 'must', ['might', 'could']],
    ['She has ___ finished her homework.', 'already', ['yet', 'ever']],
  ],
  B2: [
    ['By the time we arrived, the film ___.', 'had started', ['has started', 'started']],
    ['She said she ___ call me the next day.', 'would', ['will', 'can']],
    ['I wish I ___ more time.', 'had', ['have', 'would have']],
    ['___ the rain, we went out.', 'Despite', ['Although', 'However']],
    ['The project ___ by the end of May.', 'will have been completed', ['will complete', 'is completing']],
    ['If I had known, I ___ you.', 'would have told', ['would tell', 'will tell']],
    ['He denied ___ the money.', 'taking', ['to take', 'take']],
    ['I\'m used to ___ early.', 'getting up', ['get up', 'got up']],
    ['It\'s high time we ___.', 'left', ['leave', 'will leave']],
    ['She asked me where I ___.', 'lived', ['do live', 'did live']],
    ['Not only ___ late, but he also forgot the tickets.', 'was he', ['he was', 'he is']],
    ['You\'d better ___ now.', 'go', ['to go', 'going']],
  ],
  C1: [
    ['Never ___ such a beautiful place.', 'have I seen', ['I have seen', 'I saw']],
    ['It is essential that he ___ on time.', 'be', ['is', 'will be']],
    ['If I had studied medicine, I ___ a doctor now.', 'would be', ['would have been', 'will be']],
    ['What we need ___ more time.', 'is', ['are', 'be']],
    ['Hardly ___ arrived when it started raining.', 'had we', ['we had', 'have we']],
    ['I suggest that she ___ the offer.', 'accept', ['accepts', 'accepted']],
    ['___ it not for your help, I would have failed.', 'Were', ['Was', 'Had']],
    ['It was John ___ broke the window.', 'who', ['what', 'which']],
    ['She is said ___ very wealthy.', 'to be', ['being', 'be']],
    ['Little ___ he know what was waiting for him.', 'did', ['does', 'had']],
    ['Should you ___ any problems, call me.', 'have', ['had', 'having']],
    ['The more you practice, ___ you get.', 'the better', ['better', 'the best']],
  ],
}

// ─── Dictado de números ───────────────────────────────────────────────────────

const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve',
  'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen']
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety']

export function numberToWords(n: number): string {
  if (n < 20) return ONES[n]
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : '')
  if (n < 1000) return `${ONES[Math.floor(n / 100)]} hundred${n % 100 ? ` ${numberToWords(n % 100)}` : ''}`
  if (n < 1_000_000) return `${numberToWords(Math.floor(n / 1000))} thousand${n % 1000 ? ` ${numberToWords(n % 1000)}` : ''}`
  return `${numberToWords(Math.floor(n / 1_000_000))} million${n % 1_000_000 ? ` ${numberToWords(n % 1_000_000)}` : ''}`
}

function yearToWords(y: number): string {
  if (y >= 2000 && y < 2010) return `two thousand${y % 10 ? ` ${ONES[y % 10]}` : ''}`
  const hi = Math.floor(y / 100), lo = y % 100
  return `${numberToWords(hi)} ${lo === 0 ? 'hundred' : lo < 10 ? `oh ${ONES[lo]}` : numberToWords(lo)}`
}

const digitWord = (d: string) => (d === '0' ? 'oh' : ONES[Number(d)])

export interface NumberItem {
  /** Lo que se lee en voz alta. */
  say: string
  /** Lo que se espera que escriba. */
  answer: string
  /** Respuestas que también valen. */
  alternatives: string[]
  kind: string
}

const rand = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1))

const makers: Record<string, () => NumberItem> = {
  small: () => { const n = rand(0, 20); return { say: numberToWords(n), answer: String(n), alternatives: [], kind: 'Número' } },
  tens: () => { const n = rand(21, 99); return { say: numberToWords(n), answer: String(n), alternatives: [], kind: 'Número' } },
  teenTy: () => { const t = rand(3, 9); const n = Math.random() < 0.5 ? 10 + t : t * 10; return { say: numberToWords(n), answer: String(n), alternatives: [], kind: '¿-teen o -ty?' } },
  hundreds: () => { const n = rand(100, 999); return { say: numberToWords(n), answer: String(n), alternatives: [], kind: 'Centenas' } },
  thousands: () => { const n = rand(1000, 99999); return { say: numberToWords(n), answer: String(n), alternatives: [n.toLocaleString('en-US')], kind: 'Miles' } },
  millions: () => { const n = rand(1, 9) * 1_000_000 + rand(0, 9) * 100_000; return { say: numberToWords(n), answer: String(n), alternatives: [n.toLocaleString('en-US')], kind: 'Millones' } },
  price: () => {
    const d = rand(1, 99), c = rand(1, 99)
    const answer = `${d}.${String(c).padStart(2, '0')}`
    return { say: `${numberToWords(d)} dollars and ${numberToWords(c)} cents`, answer, alternatives: [`$${answer}`], kind: 'Precio' }
  },
  year: () => { const y = rand(1950, 2030); return { say: yearToWords(y), answer: String(y), alternatives: [], kind: 'Año' } },
  phone: () => {
    const digits = Array.from({ length: 7 }, () => String(rand(0, 9))).join('')
    return { say: digits.split('').map(digitWord).join(', '), answer: digits, alternatives: [`${digits.slice(0, 3)}-${digits.slice(3)}`, `${digits.slice(0, 3)} ${digits.slice(3)}`], kind: 'Teléfono' }
  },
  decimal: () => {
    const a = rand(0, 20), b = String(rand(1, 99))
    return { say: `${numberToWords(a)} point ${b.split('').map(d => ONES[Number(d)]).join(' ')}`, answer: `${a}.${b}`, alternatives: [], kind: 'Decimal' }
  },
  percent: () => { const n = rand(1, 100); return { say: `${numberToWords(n)} percent`, answer: String(n), alternatives: [`${n}%`], kind: 'Porcentaje (solo el número)' } },
}

const NUMBER_MIX: Record<CEFRLevel, string[]> = {
  A1: ['small', 'small', 'tens', 'tens', 'teenTy', 'teenTy', 'tens', 'phone'],
  A2: ['tens', 'teenTy', 'hundreds', 'hundreds', 'price', 'year', 'phone', 'price'],
  B1: ['hundreds', 'thousands', 'price', 'year', 'year', 'phone', 'decimal', 'percent'],
  B2: ['thousands', 'thousands', 'millions', 'decimal', 'decimal', 'percent', 'year', 'price'],
  C1: ['thousands', 'millions', 'millions', 'decimal', 'decimal', 'percent', 'price', 'phone'],
}

export function numberRound(level: CEFRLevel): NumberItem[] {
  return NUMBER_MIX[level].map(k => makers[k]())
}
