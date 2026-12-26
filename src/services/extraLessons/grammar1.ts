import type { ExtraLesson } from './types'

// Gramática: infinitivo, artículos, preposiciones y presentes.

export const infinitive: ExtraLesson = {
  id: 'infinitivo-to-ing',
  title: '¿Verbo con "to", sin "to" o con -ing?',
  subtitle: 'want to go, can go, enjoy going',
  level: 'A2',
  category: 'grammar',
  icon: '🔀',
  minutes: 20,
  intro:
    'En español decimos "quiero viajar", "puedo viajar" y "me gusta viajar" siempre con la misma forma. En inglés no: según la palabra que va antes, el segundo verbo va sin "to", con "to" o con -ing. La parte básica es de nivel A2 y la última sección (verbos que cambian de significado) es de B1.',
  sections: [
    {
      title: 'Las tres formas del verbo',
      body: 'Todo verbo en inglés tiene tres formas que se usan después de otra palabra:\nLa forma base es el verbo tal cual, sin nada: work, go, eat.\nEl infinitivo con "to": to work, to go, to eat.\nLa forma -ing (gerundio): working, going, eating.\nNo hay una regla de significado: depende de la palabra que va ANTES. Por eso conviene aprender cada verbo con su compañero ("want to", "enjoy -ing").',
      table: {
        head: ['Forma', 'Ejemplo', 'Va después de…'],
        rows: [
          ['Base (sin to)', 'I can swim.', 'can, should, must, will, let, make…'],
          ['Con to', 'I want to swim.', 'want, need, decide, hope, would like…'],
          ['Con -ing', 'I enjoy swimming.', 'enjoy, finish, stop, avoid, y toda preposición'],
        ],
      },
    },
    {
      title: '1. Sin "to": después de los modales y de let / make',
      body: 'Después de los verbos modales el verbo va SIEMPRE en forma base, sin "to" y sin -s: can, could, will, would, should, must, might, may.\nTambién después de los auxiliares do / does / did en preguntas y negaciones, y después de let (dejar) y make (hacer que).\nOjo: "have to" (tener que) sí lleva "to", porque "have" no es un modal: I have to work.',
      examples: [
        { en: 'I can speak English.', es: 'Puedo hablar inglés.' },
        { en: 'You should see a doctor.', es: 'Deberías ver a un médico.' },
        { en: 'She will call you tomorrow.', es: 'Ella te llamará mañana.' },
        { en: 'Does he work here?', es: '¿Él trabaja aquí?' },
        { en: 'Let me help you.', es: 'Déjame ayudarte.' },
        { en: 'This song makes me cry.', es: 'Esta canción me hace llorar.' },
      ],
    },
    {
      title: '2. Con "to": después de ciertos verbos, para decir "para" y después de adjetivos',
      body: 'Muchos verbos que expresan deseos, planes o decisiones van con "to": want, need, would like, decide, plan, hope, learn, try (intentar), promise, agree, forget, remember.\nEl infinitivo con "to" también expresa propósito, lo que en español decimos con "para": I went to the bank to get money. ¡Nunca "for get"!\nY va después de adjetivos (It is easy to learn) y de palabras como what, how, where (I don\'t know what to say).',
      examples: [
        { en: 'I want to travel to Canada.', es: 'Quiero viajar a Canadá.' },
        { en: 'We decided to stay at home.', es: 'Decidimos quedarnos en casa.' },
        { en: 'I would like to order, please.', es: 'Me gustaría pedir, por favor.' },
        { en: 'She went to the store to buy milk.', es: 'Ella fue a la tienda para comprar leche.' },
        { en: 'It is difficult to understand him.', es: 'Es difícil entenderlo.' },
        { en: 'I don\'t know how to cook.', es: 'No sé cómo cocinar.' },
      ],
    },
    {
      title: '3. Con -ing: después de ciertos verbos, de toda preposición y como sujeto',
      body: 'Algunos verbos van con -ing: enjoy, finish, stop (dejar de), avoid, mind, keep (seguir), suggest, practice.\nLike, love y hate aceptan las dos formas: I like reading = I like to read.\nRegla de oro: después de una PREPOSICIÓN (in, on, at, of, for, about, before, after, without…) el verbo va siempre con -ing: interested in learning, good at cooking, before leaving.\nCuidado con "look forward to": aquí "to" es preposición, así que va con -ing: I look forward to seeing you.\nCuando el verbo es el sujeto de la frase también va con -ing: Swimming is good for you.',
      examples: [
        { en: 'I enjoy dancing.', es: 'Disfruto bailar.' },
        { en: 'He finished working at six.', es: 'Él terminó de trabajar a las seis.' },
        { en: 'I am interested in learning French.', es: 'Me interesa aprender francés.' },
        { en: 'Thank you for coming.', es: 'Gracias por venir.' },
        { en: 'Wash your hands before eating.', es: 'Lávate las manos antes de comer.' },
        { en: 'Reading is my favorite hobby.', es: 'Leer es mi pasatiempo favorito.' },
      ],
    },
    {
      title: '4. (B1) Verbos que cambian de significado',
      body: 'Unos pocos verbos aceptan "to" y -ing, pero el significado cambia:\nstop + -ing = dejar de hacer algo. stop + to = parar para hacer otra cosa.\nremember / forget + to = acordarse / olvidarse de hacer algo (antes de hacerlo). remember + -ing = recordar algo que ya pasó.\ntry + to = intentar (con esfuerzo). try + -ing = probar algo para ver qué pasa.',
      examples: [
        { en: 'I stopped smoking last year.', es: 'Dejé de fumar el año pasado.' },
        { en: 'I stopped to buy coffee.', es: 'Paré para comprar café.' },
        { en: 'Remember to call your mother.', es: 'Acuérdate de llamar a tu mamá.' },
        { en: 'I remember meeting her in 2019.', es: 'Recuerdo haberla conocido en 2019.' },
      ],
    },
  ],
  mistakes: [
    { wrong: 'I want learn English.', right: 'I want to learn English.', why: '"Want" siempre va seguido de "to".' },
    { wrong: 'I can to drive.', right: 'I can drive.', why: 'Después de un modal (can, should, must…) nunca va "to".' },
    { wrong: 'I enjoy to dance.', right: 'I enjoy dancing.', why: '"Enjoy" va seguido de -ing.' },
    { wrong: 'I went there for buy bread.', right: 'I went there to buy bread.', why: 'Para decir "para + verbo" se usa "to", no "for".' },
    { wrong: 'I\'m interested in learn Python.', right: 'I\'m interested in learning Python.', why: 'Después de una preposición (in) el verbo va con -ing.' },
    { wrong: 'She must studies more.', right: 'She must study more.', why: 'Después de un modal el verbo va en forma base, sin -s.' },
  ],
  exercises: [
    { type: 'choice', prompt: 'I want ___ to London next year.', options: ['travel', 'to travel', 'traveling', 'travels'], answer: 'to travel', explanation: '"Want" va seguido de "to" + verbo.' },
    { type: 'choice', prompt: 'You should ___ more water.', options: ['drink', 'to drink', 'drinking', 'drinks'], answer: 'drink', explanation: '"Should" es un modal: el verbo va en forma base, sin "to".' },
    { type: 'fill', prompt: 'I enjoy ___ (read) before going to sleep.', answers: ['reading'], explanation: '"Enjoy" va seguido de -ing: enjoy reading.' },
    { type: 'fill', prompt: 'Let me ___ (help) you with that bag.', answers: ['help'], explanation: 'Después de "let" el verbo va en forma base: let me help.' },
    {
      type: 'match',
      prompt: 'Une cada palabra con la forma del verbo que va después.',
      pairs: [['can', '+ verbo base'], ['want', '+ to + verbo'], ['enjoy', '+ verbo -ing'], ['should', '+ verbo base'], ['decide', '+ to + verbo'], ['finish', '+ verbo -ing']],
      explanation: 'Modales → base. Deseos y decisiones → to. Enjoy, finish, stop, avoid → -ing.',
    },
    { type: 'choice', prompt: 'She went to the bank ___ some money.', options: ['for get', 'to get', 'getting', 'get'], answer: 'to get', explanation: 'Para expresar propósito ("para") se usa "to" + verbo.' },
    { type: 'fill', prompt: 'I\'m very good at ___ (cook).', answers: ['cooking'], explanation: 'Después de la preposición "at" el verbo va con -ing.' },
    { type: 'order', prompt: 'Ordena la frase: "Me gustaría visitar París."', words: ['I', 'would', 'like', 'to', 'visit', 'Paris'], explanation: '"Would like" va con "to" + verbo.' },
    { type: 'choice', prompt: '¿Cuál es correcta?', options: ['I can to swim.', 'I can swimming.', 'I can swim.', 'I can swims.'], answer: 'I can swim.', explanation: '"Can" + verbo base, sin "to" ni -s.' },
    { type: 'fill', prompt: 'I look forward to ___ (see) you soon.', answers: ['seeing'], explanation: 'En "look forward to", "to" es preposición, así que va con -ing.' },
    { type: 'choice', prompt: '"Dejé de fumar" en inglés es…', options: ['I stopped to smoke.', 'I stopped smoking.', 'I stopped smoke.', 'I stopped for smoke.'], answer: 'I stopped smoking.', explanation: '"Stop + -ing" = dejar de hacer algo. "Stop to smoke" sería parar para fumar.' },
    { type: 'choice', prompt: 'It is easy ___ English with games.', options: ['learn', 'learning', 'to learn', 'for learn'], answer: 'to learn', explanation: 'Después de un adjetivo (easy) va "to" + verbo.' },
  ],
}

export const articles: ExtraLesson = {
  id: 'articulos',
  title: 'Artículos: a, an y the',
  subtitle: 'a book, an apple, the sun',
  level: 'A1',
  category: 'grammar',
  icon: '🅰️',
  minutes: 15,
  intro: 'En inglés solo hay tres artículos y no cambian por género ni número: no existe "la", "las", "los". Aprende cuándo usar a, an, the y cuándo no usar ninguno.',
  sections: [
    {
      title: '"A" y "an": un / una',
      body: 'Se usan con una sola cosa contable que se menciona por primera vez o que no es específica.\n"A" va antes de un SONIDO de consonante: a book, a car, a university (suena "iu").\n"An" va antes de un SONIDO de vocal: an apple, an egg, an hour (la h no suena).\nLo que importa es el sonido, no la letra.\nEn inglés se usa con las profesiones, aunque en español no: She is a doctor (Ella es doctora).',
      examples: [
        { en: 'I have a dog.', es: 'Tengo un perro.' },
        { en: 'She eats an apple every day.', es: 'Ella come una manzana todos los días.' },
        { en: 'He is an engineer.', es: 'Él es ingeniero.' },
        { en: 'We waited for an hour.', es: 'Esperamos una hora.' },
      ],
    },
    {
      title: '"The": el, la, los, las',
      body: 'Se usa cuando ya sabemos de qué cosa hablamos: porque ya se mencionó, porque solo hay una o porque es obvio por el contexto.\nSirve para singular y plural, masculino y femenino: the book, the books, the girl, the girls.',
      examples: [
        { en: 'I bought a car. The car is red.', es: 'Compré un carro. El carro es rojo.' },
        { en: 'The sun is very hot today.', es: 'El sol está muy caliente hoy.' },
        { en: 'Can you close the door, please?', es: '¿Puedes cerrar la puerta, por favor?' },
      ],
    },
    {
      title: 'Sin artículo',
      body: 'Cuando hablamos de algo en general (en plural o incontable) NO se usa artículo, aunque en español sí: Dogs are friendly (Los perros son amigables). I like coffee (Me gusta el café).\nTampoco con: nombres de personas y la mayoría de países y ciudades (Colombia, Bogotá), idiomas (English), deportes (soccer), comidas (have breakfast), y en expresiones como go to work, go home, at school.',
      examples: [
        { en: 'Cats sleep a lot.', es: 'Los gatos duermen mucho.' },
        { en: 'I love music.', es: 'Me encanta la música.' },
        { en: 'She speaks English.', es: 'Ella habla inglés.' },
        { en: 'We have lunch at one.', es: 'Almorzamos a la una.' },
      ],
    },
  ],
  mistakes: [
    { wrong: 'She is doctor.', right: 'She is a doctor.', why: 'Con profesiones en singular se usa "a / an".' },
    { wrong: 'I like the coffee.', right: 'I like coffee.', why: 'Hablando en general, sin artículo.' },
    { wrong: 'a apple', right: 'an apple', why: '"Apple" empieza con sonido de vocal: an.' },
    { wrong: 'an university', right: 'a university', why: '"University" suena "iu", que es sonido de consonante: a.' },
  ],
  exercises: [
    { type: 'choice', prompt: 'I have ___ umbrella.', options: ['a', 'an', 'the', '—'], answer: 'an', explanation: '"Umbrella" empieza con sonido de vocal: an.' },
    { type: 'choice', prompt: 'My brother is ___ teacher.', options: ['a', 'an', 'the', '—'], answer: 'a', explanation: 'Con profesiones se usa "a / an".' },
    { type: 'choice', prompt: '___ moon is beautiful tonight.', options: ['A', 'An', 'The', '—'], answer: 'The', explanation: 'Solo hay una luna: the.' },
    { type: 'choice', prompt: 'I love ___ chocolate.', options: ['a', 'an', 'the', '—'], answer: '—', explanation: 'Hablando de algo en general no se usa artículo.' },
    { type: 'fill', prompt: 'We waited for ___ hour. (a / an)', answers: ['an'], explanation: 'En "hour" la h no suena: an hour.' },
    {
      type: 'match',
      prompt: 'Une cada palabra con su artículo.',
      pairs: [['egg', 'an'], ['car', 'a'], ['hour', 'an'], ['university', 'a'], ['orange', 'an'], ['house', 'a']],
      explanation: 'Lo que cuenta es el sonido inicial: vocal → an, consonante → a.',
    },
    { type: 'choice', prompt: 'I bought a shirt and a hat. ___ shirt is blue.', options: ['A', 'An', 'The', '—'], answer: 'The', explanation: 'Ya mencionamos la camisa: ahora es "the".' },
    { type: 'order', prompt: 'Ordena: "Ella es ingeniera."', words: ['She', 'is', 'an', 'engineer'], explanation: '"Engineer" empieza con sonido de vocal: an engineer.' },
  ],
}

export const prepositions: ExtraLesson = {
  id: 'preposiciones-in-on-at',
  title: 'Preposiciones in, on y at',
  subtitle: 'at 7, on Monday, in July',
  level: 'A1',
  category: 'grammar',
  icon: '📍',
  minutes: 15,
  intro: 'En español todo es "en": en julio, en lunes, en la casa. En inglés depende de qué tan específico es el momento o el lugar. Piensa en una pirámide: in (lo más grande), on (mediano), at (lo más exacto).',
  sections: [
    {
      title: 'Tiempo',
      body: 'AT para horas exactas y momentos concretos: at 7 o\'clock, at noon, at night, at the weekend (inglés británico).\nON para días y fechas: on Monday, on July 4th, on my birthday, on the weekend (inglés americano).\nIN para periodos largos: meses, años, estaciones, décadas y partes del día: in July, in 2025, in summer, in the morning.',
      table: {
        head: ['Preposición', 'Se usa con', 'Ejemplos'],
        rows: [
          ['at', 'horas y momentos', 'at 8:30, at noon, at night'],
          ['on', 'días y fechas', 'on Friday, on May 5th'],
          ['in', 'meses, años, estaciones, partes del día', 'in March, in 2024, in the evening'],
        ],
      },
      examples: [
        { en: 'The class starts at nine.', es: 'La clase empieza a las nueve.' },
        { en: 'I don\'t work on Sundays.', es: 'No trabajo los domingos.' },
        { en: 'My birthday is in October.', es: 'Mi cumpleaños es en octubre.' },
      ],
    },
    {
      title: 'Lugar',
      body: 'IN = dentro de un espacio: in the box, in the kitchen, in Bogotá, in Colombia.\nON = sobre una superficie: on the table, on the wall, on the floor, on the second floor, on Main Street.\nAT = en un punto o sitio concreto: at the door, at the bus stop, at home, at work, at school, at 25 Main Street (dirección exacta).',
      examples: [
        { en: 'The keys are in my bag.', es: 'Las llaves están en mi bolso.' },
        { en: 'There is a picture on the wall.', es: 'Hay un cuadro en la pared.' },
        { en: 'I\'m at the supermarket.', es: 'Estoy en el supermercado.' },
        { en: 'She lives on Oak Street.', es: 'Ella vive en la calle Oak.' },
      ],
    },
  ],
  mistakes: [
    { wrong: 'in Monday', right: 'on Monday', why: 'Los días van con "on".' },
    { wrong: 'on 2025', right: 'in 2025', why: 'Los años van con "in".' },
    { wrong: 'in 5 o\'clock', right: 'at 5 o\'clock', why: 'Las horas exactas van con "at".' },
    { wrong: 'I am in home.', right: 'I am at home.', why: 'Se dice "at home", "at work", "at school".' },
  ],
  exercises: [
    { type: 'choice', prompt: 'The meeting is ___ 3 p.m.', options: ['in', 'on', 'at'], answer: 'at', explanation: 'Hora exacta: at.' },
    { type: 'choice', prompt: 'We go to the beach ___ summer.', options: ['in', 'on', 'at'], answer: 'in', explanation: 'Estaciones: in.' },
    { type: 'choice', prompt: 'My party is ___ Saturday.', options: ['in', 'on', 'at'], answer: 'on', explanation: 'Días: on.' },
    { type: 'choice', prompt: 'The milk is ___ the fridge.', options: ['in', 'on', 'at'], answer: 'in', explanation: 'Dentro de algo: in.' },
    { type: 'choice', prompt: 'Your phone is ___ the table.', options: ['in', 'on', 'at'], answer: 'on', explanation: 'Sobre una superficie: on.' },
    { type: 'fill', prompt: 'I\'m ___ work right now. (in / on / at)', answers: ['at'], explanation: 'Se dice "at work".' },
    {
      type: 'match',
      prompt: 'Une cada expresión con su preposición.',
      pairs: [['___ 1998', 'in'], ['___ Tuesday', 'on'], ['___ midnight', 'at'], ['___ the morning', 'in'], ['___ my birthday', 'on'], ['___ the bus stop', 'at']],
    },
    { type: 'order', prompt: 'Ordena: "Nací en mayo."', words: ['I', 'was', 'born', 'in', 'May'], explanation: 'Meses: in.' },
  ],
}

export const presents: ExtraLesson = {
  id: 'presente-simple-continuo',
  title: 'Presente simple o presente continuo',
  subtitle: 'I work / I am working',
  level: 'A2',
  category: 'grammar',
  icon: '⏱️',
  minutes: 18,
  intro: '"I work" y "I am working" se traducen igual ("trabajo"), pero no significan lo mismo. Uno habla de costumbres y el otro de lo que pasa ahora mismo.',
  sections: [
    {
      title: 'Presente simple: costumbres y verdades',
      body: 'Úsalo para rutinas, hábitos, gustos y cosas que siempre son verdad.\nSe forma con el verbo base; con he / she / it se añade -s: I work, she works.\nNegativa: don\'t / doesn\'t + verbo base. Pregunta: Do / Does + sujeto + verbo base.\nPalabras típicas: always, usually, often, sometimes, never, every day, on Mondays.',
      examples: [
        { en: 'I drink coffee every morning.', es: 'Tomo café todas las mañanas.' },
        { en: 'She works in a hospital.', es: 'Ella trabaja en un hospital.' },
        { en: 'Water boils at 100 degrees.', es: 'El agua hierve a 100 grados.' },
        { en: 'Does he play soccer?', es: '¿Él juega fútbol?' },
      ],
    },
    {
      title: 'Presente continuo: lo que pasa ahora',
      body: 'Úsalo para acciones que están pasando en este momento o en esta temporada, y para planes ya decididos del futuro cercano.\nSe forma con am / is / are + verbo con -ing: I am working, she is working.\nPalabras típicas: now, right now, at the moment, today, this week, look!, listen!',
      examples: [
        { en: 'I am studying English right now.', es: 'Estoy estudiando inglés ahora mismo.' },
        { en: 'Look! It is raining.', es: '¡Mira! Está lloviendo.' },
        { en: 'She is working from home this week.', es: 'Ella está trabajando desde casa esta semana.' },
        { en: 'We are meeting John tomorrow.', es: 'Nos vemos con John mañana.' },
      ],
    },
    {
      title: 'Verbos que no se usan en continuo',
      body: 'Los verbos de estado (sentimientos, opiniones, posesión, sentidos) casi nunca van con -ing: like, love, hate, want, need, know, understand, believe, have (tener), own.\nSe dice "I want a coffee", no "I am wanting a coffee".',
      examples: [
        { en: 'I know the answer.', es: 'Sé la respuesta.' },
        { en: 'She needs help now.', es: 'Ella necesita ayuda ahora.' },
      ],
    },
  ],
  mistakes: [
    { wrong: 'I am go to the gym every day.', right: 'I go to the gym every day.', why: 'Una rutina (every day) va en presente simple.' },
    { wrong: 'She work in a bank.', right: 'She works in a bank.', why: 'Con she / he / it el presente simple lleva -s.' },
    { wrong: 'I am understanding.', right: 'I understand.', why: '"Understand" es un verbo de estado: no va en continuo.' },
    { wrong: 'He watching TV now.', right: 'He is watching TV now.', why: 'El continuo necesita am / is / are.' },
  ],
  exercises: [
    { type: 'choice', prompt: 'Shh! The baby ___.', options: ['sleeps', 'is sleeping', 'sleep', 'sleeping'], answer: 'is sleeping', explanation: 'Está pasando ahora: presente continuo.' },
    { type: 'choice', prompt: 'My father ___ in a factory.', options: ['works', 'is working', 'work', 'working'], answer: 'works', explanation: 'Es su trabajo habitual: presente simple con -s.' },
    { type: 'choice', prompt: 'I ___ a new car. (quiero)', options: ['want', 'am wanting', 'wants', 'wanting'], answer: 'want', explanation: '"Want" es un verbo de estado: no va en continuo.' },
    { type: 'fill', prompt: 'They ___ (play) soccer every Saturday.', answers: ['play'], explanation: 'Rutina (every Saturday): presente simple.' },
    { type: 'fill', prompt: 'Look! She ___ (dance).', answers: ['is dancing', "'s dancing"], explanation: '"Look!" indica que pasa ahora: is dancing.' },
    { type: 'choice', prompt: '___ you usually walk to work?', options: ['Do', 'Are', 'Does', 'Is'], answer: 'Do', explanation: 'Costumbre (usually): presente simple, pregunta con Do.' },
    {
      type: 'match',
      prompt: 'Une cada expresión con el tiempo verbal que suele acompañarla.',
      pairs: [['every day', 'presente simple'], ['right now', 'presente continuo'], ['usually', 'presente simple'], ['at the moment', 'presente continuo']],
    },
    { type: 'order', prompt: 'Ordena: "Estoy leyendo un libro."', words: ['I', 'am', 'reading', 'a', 'book'], explanation: 'Presente continuo: am + verbo -ing.' },
  ],
}
