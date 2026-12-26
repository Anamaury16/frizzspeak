import type { ExtraLesson } from './types'

// Gramática: pasado, present perfect, contables y condicionales.

export const pastSimple: ExtraLesson = {
  id: 'pasado-simple',
  title: 'Pasado simple: regulares e irregulares',
  subtitle: 'I worked, I went, did you…?',
  level: 'A2',
  category: 'grammar',
  icon: '⏪',
  minutes: 18,
  intro: 'El pasado simple cuenta acciones terminadas en un momento del pasado: ayer, la semana pasada, en 2010. Es más fácil que en español: la forma es la misma para todas las personas.',
  sections: [
    {
      title: 'Verbos regulares: + ed',
      body: 'A la mayoría de los verbos se les añade -ed: work → worked, play → played.\nSi terminan en -e, solo -d: live → lived.\nSi terminan en consonante + y, la y cambia a -ied: study → studied.\nSi son cortos y terminan en consonante-vocal-consonante, se dobla la última: stop → stopped.',
      examples: [
        { en: 'I worked until nine yesterday.', es: 'Trabajé hasta las nueve ayer.' },
        { en: 'She studied medicine.', es: 'Ella estudió medicina.' },
        { en: 'We lived in Cali for two years.', es: 'Vivimos en Cali dos años.' },
      ],
    },
    {
      title: 'Verbos irregulares: hay que aprenderlos',
      body: 'Los verbos más comunes son irregulares y cambian por completo. No hay regla: se aprenden de memoria, poco a poco.',
      table: {
        head: ['Verbo', 'Pasado', 'Significado'],
        rows: [
          ['go', 'went', 'ir'], ['have', 'had', 'tener'], ['do', 'did', 'hacer'], ['see', 'saw', 'ver'],
          ['eat', 'ate', 'comer'], ['buy', 'bought', 'comprar'], ['make', 'made', 'hacer, fabricar'],
          ['take', 'took', 'tomar, llevar'], ['come', 'came', 'venir'], ['get', 'got', 'conseguir, llegar'],
        ],
      },
    },
    {
      title: 'Negativas y preguntas con "did"',
      body: 'Para negar y preguntar se usa "did", y el verbo vuelve a su forma BASE (sin -ed y sin forma irregular).\nNegativa: I didn\'t go (no "I didn\'t went").\nPregunta: Did you go? Respuesta corta: Yes, I did. / No, I didn\'t.\nEl verbo "to be" es especial: was / were, y no usa did: I was tired. Were you at home?',
      examples: [
        { en: 'I didn\'t see the movie.', es: 'No vi la película.' },
        { en: 'Did you buy the tickets?', es: '¿Compraste los boletos?' },
        { en: 'Where did they go?', es: '¿A dónde fueron?' },
        { en: 'We were very happy.', es: 'Estábamos muy felices.' },
      ],
    },
  ],
  mistakes: [
    { wrong: 'I didn\'t went.', right: 'I didn\'t go.', why: 'Después de "didn\'t" el verbo va en forma base.' },
    { wrong: 'Did you saw it?', right: 'Did you see it?', why: 'En preguntas con "did" el verbo va en forma base.' },
    { wrong: 'I goed to the park.', right: 'I went to the park.', why: '"Go" es irregular: went.' },
    { wrong: 'She was study.', right: 'She studied.', why: 'El pasado simple de un verbo normal no lleva "was".' },
  ],
  exercises: [
    { type: 'fill', prompt: 'Yesterday I ___ (go) to the cinema.', answers: ['went'], explanation: '"Go" es irregular: went.' },
    { type: 'fill', prompt: 'She ___ (study) all night.', answers: ['studied'], explanation: 'Consonante + y → -ied: studied.' },
    { type: 'choice', prompt: 'I didn\'t ___ the email.', options: ['saw', 'see', 'seen', 'seeing'], answer: 'see', explanation: 'Después de "didn\'t" va la forma base.' },
    { type: 'choice', prompt: '___ you call your mother?', options: ['Do', 'Did', 'Was', 'Were'], answer: 'Did', explanation: 'Pregunta en pasado con un verbo normal: Did.' },
    { type: 'choice', prompt: 'We ___ tired after the trip.', options: ['was', 'were', 'did', 'are'], answer: 'were', explanation: '"To be" en pasado con "we": were.' },
    {
      type: 'match',
      prompt: 'Une cada verbo con su pasado.',
      pairs: [['buy', 'bought'], ['eat', 'ate'], ['take', 'took'], ['come', 'came'], ['have', 'had'], ['make', 'made']],
    },
    { type: 'order', prompt: 'Ordena: "¿Qué hiciste el fin de semana?"', words: ['What', 'did', 'you', 'do', 'on', 'the', 'weekend'], explanation: 'Wh- + did + sujeto + verbo base.' },
    { type: 'fill', prompt: 'They ___ (not / visit) the museum.', answers: ["didn't visit", 'did not visit'], explanation: 'Negativa: didn\'t + verbo base.' },
  ],
}

export const presentPerfect: ExtraLesson = {
  id: 'present-perfect',
  title: 'Present perfect o pasado simple',
  subtitle: 'I have been / I went',
  level: 'B1',
  category: 'grammar',
  icon: '🔗',
  minutes: 20,
  intro: 'El present perfect (have + participio) conecta el pasado con el presente. Es uno de los temas más confusos para hispanohablantes porque no siempre coincide con el "he hecho" del español.',
  sections: [
    {
      title: 'Cómo se forma',
      body: 'have / has + participio pasado.\nRegulares: el participio es igual al pasado (worked, studied).\nIrregulares: hay que aprenderlo: be → been, go → gone, see → seen, do → done, eat → eaten, write → written.\nNegativa: haven\'t / hasn\'t + participio. Pregunta: Have / Has + sujeto + participio.',
      examples: [
        { en: 'I have finished my homework.', es: 'He terminado mi tarea.' },
        { en: 'She has never been to Europe.', es: 'Ella nunca ha estado en Europa.' },
        { en: 'Have you eaten sushi?', es: '¿Has comido sushi?' },
      ],
    },
    {
      title: 'Cuándo usar el present perfect',
      body: '1. Experiencias en la vida, sin decir cuándo: I have visited Mexico. Have you ever…?\n2. Acciones que empezaron en el pasado y siguen ahora, con for (durante) y since (desde): I have lived here for five years / since 2020.\n3. Pasado reciente con resultado ahora, con just, already, yet: I have just arrived. Have you finished yet?',
      examples: [
        { en: 'Have you ever met a famous person?', es: '¿Alguna vez has conocido a alguien famoso?' },
        { en: 'I have worked here since 2021.', es: 'Trabajo aquí desde 2021.' },
        { en: 'He has just left.', es: 'Él acaba de salir.' },
        { en: 'I haven\'t finished yet.', es: 'Todavía no he terminado.' },
      ],
    },
    {
      title: 'La diferencia con el pasado simple',
      body: 'Si dices CUÁNDO pasó (yesterday, last year, in 2019, two days ago), usa pasado simple, nunca present perfect.\nI went to Paris last year. ✓ / I have been to Paris last year. ✗\nSi no importa cuándo, o sigue hasta ahora, usa present perfect.\nOjo: para "llevo 5 años aquí" el inglés usa present perfect: I have been here for five years (no "I am here for five years").',
      table: {
        head: ['Present perfect', 'Pasado simple'],
        rows: [
          ['I have seen that movie.', 'I saw that movie last night.'],
          ['She has lived here for 3 years.', 'She lived there in 2015.'],
          ['Have you ever been to Peru?', 'When did you go to Peru?'],
        ],
      },
    },
  ],
  mistakes: [
    { wrong: 'I have seen him yesterday.', right: 'I saw him yesterday.', why: 'Con un momento concreto (yesterday) va pasado simple.' },
    { wrong: 'I live here since 2019.', right: 'I have lived here since 2019.', why: 'Con "since" y algo que sigue hoy se usa present perfect.' },
    { wrong: 'She has went home.', right: 'She has gone home.', why: 'El participio de "go" es "gone".' },
    { wrong: 'I am here for two years.', right: 'I have been here for two years.', why: 'Para "llevo X tiempo" se usa present perfect.' },
  ],
  exercises: [
    { type: 'choice', prompt: 'I ___ to Spain three times.', options: ['have been', 'was', 'went', 'am'], answer: 'have been', explanation: 'Experiencia sin decir cuándo: present perfect.' },
    { type: 'choice', prompt: 'We ___ the new restaurant last Friday.', options: ['have tried', 'tried', 'has tried', 'try'], answer: 'tried', explanation: '"Last Friday" es un momento concreto: pasado simple.' },
    { type: 'choice', prompt: 'She has worked here ___ 2018.', options: ['for', 'since', 'ago', 'during'], answer: 'since', explanation: '"Since" + punto de inicio (2018).' },
    { type: 'choice', prompt: 'They have been married ___ ten years.', options: ['for', 'since', 'ago', 'from'], answer: 'for', explanation: '"For" + duración (ten years).' },
    { type: 'fill', prompt: 'Have you ever ___ (eat) Indian food?', answers: ['eaten'], explanation: 'Participio de "eat": eaten.' },
    { type: 'fill', prompt: 'I ___ (just / finish) the report.', answers: ['have just finished', "'ve just finished"], explanation: '"Just" con present perfect: have just finished.' },
    {
      type: 'match',
      prompt: 'Une cada verbo con su participio.',
      pairs: [['be', 'been'], ['go', 'gone'], ['see', 'seen'], ['write', 'written'], ['do', 'done'], ['take', 'taken']],
    },
    { type: 'order', prompt: 'Ordena: "Todavía no he terminado."', words: ['I', "haven't", 'finished', 'yet'], explanation: '"Yet" va al final en negativas y preguntas.' },
  ],
}

export const countables: ExtraLesson = {
  id: 'contables-incontables',
  title: 'Contables e incontables: some, any, much, many',
  subtitle: 'some apples, any milk, how much…?',
  level: 'A2',
  category: 'grammar',
  icon: '🧮',
  minutes: 16,
  intro: 'En inglés algunos sustantivos se pueden contar (one apple, two apples) y otros no (water, money, information). Esto cambia las palabras que usamos con ellos.',
  sections: [
    {
      title: 'Contables e incontables',
      body: 'Contables: tienen plural y pueden llevar a / an o un número: a book, three books.\nIncontables: no tienen plural ni llevan a / an: water, milk, rice, money, time, information, advice, furniture, news.\nCuidado: algunos son incontables en inglés aunque en español no: information (no "informations"), advice (consejos), furniture (muebles).',
      examples: [
        { en: 'I have two sisters.', es: 'Tengo dos hermanas.' },
        { en: 'Can I have some water?', es: '¿Me das agua?' },
        { en: 'I need some information.', es: 'Necesito información.' },
      ],
    },
    {
      title: 'Some y any',
      body: 'SOME (algo de, unos) en frases afirmativas, y en preguntas para ofrecer o pedir: I have some friends. Would you like some tea?\nANY (nada de, ningún, algún) en negativas y en preguntas normales: I don\'t have any money. Do you have any questions?\nLos dos sirven para contables (en plural) e incontables.',
      examples: [
        { en: 'There are some eggs in the fridge.', es: 'Hay unos huevos en la nevera.' },
        { en: 'There isn\'t any milk.', es: 'No hay leche.' },
        { en: 'Are there any good restaurants here?', es: '¿Hay algún buen restaurante aquí?' },
      ],
    },
    {
      title: 'Much, many y a lot of',
      body: 'MANY con contables: How many brothers do you have? I don\'t have many friends.\nMUCH con incontables, sobre todo en negativas y preguntas: How much money do you need? I don\'t have much time.\nA LOT OF sirve para los dos, sobre todo en afirmativas: I have a lot of work. She has a lot of books.',
      table: {
        head: ['', 'Contables', 'Incontables'],
        rows: [
          ['¿Cuántos? / ¿Cuánto?', 'How many…?', 'How much…?'],
          ['Pocos / poco', 'not many', 'not much'],
          ['Muchos / mucho', 'a lot of', 'a lot of'],
        ],
      },
    },
  ],
  mistakes: [
    { wrong: 'informations', right: 'information', why: '"Information" es incontable: no tiene plural.' },
    { wrong: 'How much people?', right: 'How many people?', why: '"People" es contable: many.' },
    { wrong: 'I don\'t have some money.', right: 'I don\'t have any money.', why: 'En negativas se usa "any".' },
    { wrong: 'an advice', right: 'some advice / a piece of advice', why: '"Advice" es incontable: no lleva "an".' },
  ],
  exercises: [
    { type: 'choice', prompt: 'How ___ water do you drink every day?', options: ['many', 'much', 'any', 'a'], answer: 'much', explanation: '"Water" es incontable: how much.' },
    { type: 'choice', prompt: 'How ___ languages do you speak?', options: ['many', 'much', 'some', 'a lot'], answer: 'many', explanation: '"Languages" es contable: how many.' },
    { type: 'choice', prompt: 'I don\'t have ___ questions.', options: ['some', 'any', 'much', 'a'], answer: 'any', explanation: 'En negativas: any.' },
    { type: 'choice', prompt: 'Would you like ___ coffee?', options: ['some', 'any', 'many', 'an'], answer: 'some', explanation: 'Para ofrecer algo se usa "some", aunque sea pregunta.' },
    { type: 'fill', prompt: 'She has a lot ___ friends.', answers: ['of'], explanation: 'La expresión completa es "a lot of".' },
    {
      type: 'match',
      prompt: '¿Contable o incontable?',
      pairs: [['money', 'incontable'], ['chair', 'contable'], ['rice', 'incontable'], ['apple', 'contable'], ['advice', 'incontable'], ['idea', 'contable']],
    },
    { type: 'order', prompt: 'Ordena: "No tengo mucho tiempo."', words: ['I', "don't", 'have', 'much', 'time'], explanation: '"Time" es incontable: not much.' },
  ],
}

export const conditionals: ExtraLesson = {
  id: 'condicionales',
  title: 'Condicionales: if…',
  subtitle: 'If it rains, I will stay home',
  level: 'B1',
  category: 'grammar',
  icon: '🔮',
  minutes: 22,
  intro: 'Las frases con "if" (si) tienen cuatro tipos según qué tan real o probable es la situación. La clave es combinar bien los tiempos verbales de cada parte.',
  sections: [
    {
      title: 'Condicional cero: verdades y hechos',
      body: 'If + presente, presente. Para cosas que siempre pasan.\nIf you heat ice, it melts. (Si calientas hielo, se derrite.)',
      examples: [{ en: 'If I drink coffee at night, I can\'t sleep.', es: 'Si tomo café en la noche, no puedo dormir.' }],
    },
    {
      title: 'Primer condicional: situaciones posibles en el futuro',
      body: 'If + presente, will + verbo base. Para algo que probablemente pasará.\nOjo: después de "if" NO va "will": If it rains (no "if it will rain").',
      examples: [
        { en: 'If it rains tomorrow, we will stay at home.', es: 'Si llueve mañana, nos quedaremos en casa.' },
        { en: 'If you study, you will pass the exam.', es: 'Si estudias, aprobarás el examen.' },
      ],
    },
    {
      title: 'Segundo condicional: situaciones imaginarias',
      body: 'If + pasado, would + verbo base. Para algo poco probable o irreal en el presente.\nCon "to be" se puede usar "were" para todas las personas: If I were you… (Si yo fuera tú…).',
      examples: [
        { en: 'If I had a lot of money, I would travel the world.', es: 'Si tuviera mucho dinero, viajaría por el mundo.' },
        { en: 'If I were you, I would accept the job.', es: 'Si yo fuera tú, aceptaría el trabajo.' },
      ],
    },
    {
      title: 'Tercer condicional: el pasado que no pasó',
      body: 'If + had + participio, would have + participio. Para imaginar un pasado diferente (y lamentar o especular).',
      examples: [{ en: 'If I had studied, I would have passed.', es: 'Si hubiera estudiado, habría aprobado.' }],
      table: {
        head: ['Tipo', 'Parte con if', 'Resultado'],
        rows: [
          ['Cero', 'presente', 'presente'],
          ['Primero', 'presente', 'will + verbo'],
          ['Segundo', 'pasado', 'would + verbo'],
          ['Tercero', 'had + participio', 'would have + participio'],
        ],
      },
    },
  ],
  mistakes: [
    { wrong: 'If it will rain, I will stay.', right: 'If it rains, I will stay.', why: 'Después de "if" no se usa "will".' },
    { wrong: 'If I would have money, I would buy it.', right: 'If I had money, I would buy it.', why: 'En la parte con "if" del segundo condicional va pasado, no "would".' },
    { wrong: 'If I was you…', right: 'If I were you…', why: 'En consejos se prefiere "were" con todas las personas.' },
  ],
  exercises: [
    { type: 'choice', prompt: 'If you heat water to 100 °C, it ___.', options: ['boils', 'will boil', 'would boil', 'boiled'], answer: 'boils', explanation: 'Un hecho científico: condicional cero.' },
    { type: 'choice', prompt: 'If it ___ tomorrow, we will cancel the trip.', options: ['rains', 'will rain', 'rained', 'would rain'], answer: 'rains', explanation: 'Primer condicional: if + presente.' },
    { type: 'choice', prompt: 'If I won the lottery, I ___ a house.', options: ['will buy', 'would buy', 'buy', 'bought'], answer: 'would buy', explanation: 'Situación imaginaria: segundo condicional, would + verbo.' },
    { type: 'choice', prompt: 'If I ___ you, I would talk to her.', options: ['am', 'was', 'were', 'be'], answer: 'were', explanation: '"If I were you" para dar consejos.' },
    { type: 'fill', prompt: 'If you study hard, you ___ (pass) the exam.', answers: ['will pass', "'ll pass"], explanation: 'Primer condicional: will + verbo.' },
    { type: 'fill', prompt: 'If she had left earlier, she ___ (not / miss) the bus.', answers: ["wouldn't have missed", 'would not have missed'], explanation: 'Tercer condicional: would have + participio.' },
    {
      type: 'match',
      prompt: 'Une cada principio con su final.',
      pairs: [
        ['If you mix red and white,', 'you get pink.'],
        ['If you call me later,', 'I will answer.'],
        ['If I spoke Chinese,', 'I would live in Beijing.'],
        ['If we had known,', 'we would have come.'],
      ],
    },
    { type: 'order', prompt: 'Ordena: "Si tengo tiempo, te ayudaré."', words: ['If', 'I', 'have', 'time', 'I', 'will', 'help', 'you'], explanation: 'Primer condicional: if + presente, will + verbo.' },
  ],
}
