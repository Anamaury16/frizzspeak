import type { ExtraLesson } from './types'

// Temas prácticos: números, correos y direcciones.

export const numbers: ExtraLesson = {
  id: 'numeros',
  title: 'Los números en inglés',
  subtitle: 'Contar, decimales, teléfonos, precios y años',
  level: 'A1',
  category: 'practical',
  icon: '🔢',
  minutes: 25,
  intro: 'Los números aparecen todo el tiempo: precios, teléfonos, horas, fechas, direcciones. Aquí aprendes a decirlos y entenderlos como lo hace un nativo.',
  sections: [
    {
      title: 'Del 0 al 20',
      body: 'Los números del 13 al 19 terminan en -teen y el acento va al final: thirTEEN, fourTEEN.\nEl cero se dice "zero" y, en teléfonos, también "oh" (como la letra o).',
      table: {
        head: ['', '', '', ''],
        rows: [
          ['0 zero', '1 one', '2 two', '3 three'],
          ['4 four', '5 five', '6 six', '7 seven'],
          ['8 eight', '9 nine', '10 ten', '11 eleven'],
          ['12 twelve', '13 thirteen', '14 fourteen', '15 fifteen'],
          ['16 sixteen', '17 seventeen', '18 eighteen', '19 nineteen'],
        ],
      },
    },
    {
      title: 'Decenas, centenas y miles',
      body: 'Las decenas terminan en -ty y el acento va al principio: TWENty, THIRty. Así se distinguen thirTEEN (13) y THIRty (30).\n20 twenty, 30 thirty, 40 forty (¡sin u!), 50 fifty, 60 sixty, 70 seventy, 80 eighty, 90 ninety.\nEntre decena y unidad va un guion: 21 twenty-one, 45 forty-five.\n100 one hundred, 1,000 one thousand, 1,000,000 one million. "Hundred", "thousand" y "million" no llevan -s cuando van con un número: two hundred, five thousand.\nEn inglés británico se pone "and" después de hundred: 325 = three hundred and twenty-five (en inglés americano a menudo se omite).',
      examples: [
        { en: '58 — fifty-eight', es: 'cincuenta y ocho' },
        { en: '115 — one hundred (and) fifteen', es: 'ciento quince' },
        { en: '2,400 — two thousand four hundred', es: 'dos mil cuatrocientos' },
        { en: '1,500,000 — one point five million / one million five hundred thousand', es: 'un millón quinientos mil' },
      ],
    },
    {
      title: 'Ordinales: primero, segundo, tercero…',
      body: 'Se usan para fechas, pisos y posiciones. La mayoría añade -th: fourth, sixth, tenth.\nIrregulares: 1st first, 2nd second, 3rd third, 5th fifth, 8th eighth, 9th ninth, 12th twelfth, 20th twentieth.\nEn fechas: My birthday is on May 3rd (May third). In the 21st century (twenty-first).',
      examples: [
        { en: 'I live on the third floor.', es: 'Vivo en el tercer piso.' },
        { en: 'Today is June 21st.', es: 'Hoy es 21 de junio.' },
      ],
    },
    {
      title: 'Decimales, porcentajes y precios',
      body: '¡Atención! En inglés el decimal se escribe con PUNTO y se lee "point": 2.5 = two point five. 0.75 = zero point seven five (cada cifra después del punto se lee sola).\nLos miles se separan con coma: 10,000 = ten thousand.\nPorcentajes: 50% = fifty percent.\nPrecios: $4.99 = four dollars and ninety-nine cents, o más informal "four ninety-nine". £20 = twenty pounds.',
      examples: [
        { en: '3.14 — three point one four', es: 'tres coma catorce' },
        { en: '25% — twenty-five percent', es: 'veinticinco por ciento' },
        { en: '$12.50 — twelve dollars and fifty cents / twelve fifty', es: 'doce dólares con cincuenta centavos' },
      ],
    },
    {
      title: 'Teléfonos y años',
      body: 'Los números de teléfono se dicen cifra por cifra: 555-0198 = five five five, oh one nine eight. Dos cifras iguales seguidas se pueden decir "double": 22 = double two.\nLos años se dicen de dos en dos: 1998 = nineteen ninety-eight. 2015 = twenty fifteen (o two thousand fifteen). 2005 = two thousand five. 1900 = nineteen hundred.',
      examples: [
        { en: 'My number is 310 448 2277.', es: 'three one oh, double four eight, double two double seven' },
        { en: 'She was born in 1987.', es: 'nineteen eighty-seven' },
        { en: 'We moved here in 2020.', es: 'twenty twenty' },
      ],
    },
  ],
  mistakes: [
    { wrong: 'two hundreds people', right: 'two hundred people', why: '"Hundred" no lleva -s con un número delante.' },
    { wrong: '2,5 kilos (two comma five)', right: '2.5 kilos (two point five)', why: 'En inglés el decimal va con punto y se lee "point".' },
    { wrong: 'fourty', right: 'forty', why: '40 se escribe sin u.' },
    { wrong: 'I have 25 years.', right: 'I am 25 years old.', why: 'La edad se dice con "to be".' },
  ],
  exercises: [
    { type: 'listen', prompt: 'Escucha y escribe el número en cifras.', say: 'forty-seven', answers: ['47'], explanation: 'Forty-seven = 47. "Forty" se escribe sin u.' },
    { type: 'listen', prompt: 'Escucha y escribe el número en cifras.', say: 'thirteen', answers: ['13'], explanation: 'Thir-TEEN (acento al final) = 13. THIR-ty sería 30.' },
    { type: 'listen', prompt: 'Escucha el teléfono y escríbelo solo con cifras.', say: 'five five five, oh one nine eight', answers: ['5550198', '555-0198', '555 0198'], explanation: 'Cifra por cifra; "oh" es el cero.' },
    { type: 'listen', prompt: 'Escucha el año y escríbelo.', say: 'nineteen ninety-four', answers: ['1994'], explanation: 'Los años se leen de dos en dos: 19-94.' },
    { type: 'listen', prompt: 'Escucha el precio y escríbelo con punto decimal (sin el símbolo).', say: 'twelve dollars and fifty cents', answers: ['12.50', '12.5'], explanation: '$12.50: en inglés el decimal va con punto.' },
    { type: 'choice', prompt: '¿Cómo se lee 2.75?', options: ['two comma seventy-five', 'two point seven five', 'two and seventy-five', 'two dot seventy'], answer: 'two point seven five', explanation: 'El punto se lee "point" y cada cifra después se dice sola.' },
    {
      type: 'match',
      prompt: 'Une cada número con cómo se escribe.',
      pairs: [['15', 'fifteen'], ['50', 'fifty'], ['3rd', 'third'], ['12th', 'twelfth'], ['90', 'ninety'], ['1st', 'first']],
    },
    { type: 'fill', prompt: 'Escribe en letras: 21', answers: ['twenty-one', 'twenty one'], explanation: 'Decena + guion + unidad: twenty-one.' },
    { type: 'choice', prompt: 'There are ___ people in the stadium. (3,000)', options: ['three thousands', 'three thousand', 'three of thousand', 'thousand three'], answer: 'three thousand', explanation: '"Thousand" no lleva -s con un número delante.' },
    { type: 'order', prompt: 'Ordena: "Tengo treinta años."', words: ['I', 'am', 'thirty', 'years', 'old'], explanation: 'La edad: I am + número + years old.' },
  ],
}

export const email: ExtraLesson = {
  id: 'correo',
  title: 'Cómo escribir un correo en inglés',
  subtitle: 'Formal e informal, de principio a fin',
  level: 'A2',
  category: 'practical',
  icon: '✉️',
  minutes: 22,
  intro: 'Un buen correo en inglés sigue siempre la misma estructura. Aprende las frases para cada parte y cuándo usar un tono formal (trabajo, desconocidos) o informal (amigos, compañeros de confianza).',
  sections: [
    {
      title: 'Las cinco partes de un correo',
      body: '1. Subject (asunto): corto y claro. "Meeting on Friday", "Job application – Ana López".\n2. Greeting (saludo).\n3. Opening line (primera frase): por qué escribes.\n4. Body (cuerpo): la información o la petición, en párrafos cortos.\n5. Closing (despedida) + tu nombre.',
    },
    {
      title: 'Saludos y despedidas',
      body: 'Elige según qué tan formal es la relación. Después del saludo se pone coma.',
      table: {
        head: ['', 'Formal', 'Informal'],
        rows: [
          ['Saludo (sabes el nombre)', 'Dear Mr. Smith, / Dear Ms. Lee,', 'Hi Tom, / Hello Sara,'],
          ['Saludo (no sabes el nombre)', 'Dear Sir or Madam, / To whom it may concern,', '—'],
          ['Despedida', 'Kind regards, / Best regards, / Sincerely,', 'Best, / Cheers, / See you soon,'],
        ],
      },
    },
    {
      title: 'Frases útiles',
      body: 'Para empezar: I am writing to ask about… / I am writing to confirm… / Thank you for your email. / I hope you are well.\nPara pedir algo con cortesía: Could you please send me…? / I would be grateful if you could… / Would it be possible to…?\nPara adjuntar: Please find attached my CV. / I have attached the report.\nPara terminar: I look forward to hearing from you. / Please let me know if you have any questions. / Thank you in advance.',
      examples: [
        { en: 'I am writing to apply for the position of designer.', es: 'Le escribo para postularme al puesto de diseñador.' },
        { en: 'Could you please send me the invoice?', es: '¿Podría enviarme la factura, por favor?' },
        { en: 'Please find attached the documents.', es: 'Adjunto los documentos.' },
        { en: 'I look forward to hearing from you.', es: 'Quedo atento a su respuesta.' },
      ],
    },
    {
      title: 'Ejemplo completo (formal)',
      body: 'Subject: Request for information – English course\n\nDear Ms. Johnson,\n\nI am writing to ask about your evening English course. Could you please tell me the price and the start date?\n\nI would also like to know if there is a level test.\n\nI look forward to hearing from you.\n\nKind regards,\nCarlos Pérez',
    },
  ],
  mistakes: [
    { wrong: 'Dear Mr. John,', right: 'Dear Mr. Smith,', why: 'Mr. / Ms. van con el apellido, no con el nombre.' },
    { wrong: 'I write you for ask…', right: 'I am writing to ask…', why: 'Se usa "I am writing to + verbo".' },
    { wrong: 'I attach you the file.', right: 'Please find attached the file. / I have attached the file.', why: '"Attach" no lleva "you".' },
    { wrong: 'I wait your answer.', right: 'I look forward to hearing from you.', why: 'Es la frase natural para esperar respuesta.' },
  ],
  exercises: [
    { type: 'choice', prompt: 'Le escribes a una empresa y no sabes el nombre de la persona. ¿Cómo saludas?', options: ['Hi!', 'Dear Sir or Madam,', 'Hey there,', 'Dear friend,'], answer: 'Dear Sir or Madam,', explanation: 'Formal y sin nombre: Dear Sir or Madam.' },
    { type: 'choice', prompt: '¿Cuál es la mejor despedida para un correo formal?', options: ['Cheers,', 'Kind regards,', 'See ya,', 'Love,'], answer: 'Kind regards,', explanation: '"Kind regards" es formal y muy común.' },
    { type: 'fill', prompt: 'I am writing ___ confirm our meeting on Monday.', answers: ['to'], explanation: '"I am writing to + verbo" explica el motivo del correo.' },
    { type: 'choice', prompt: 'Quieres adjuntar tu hoja de vida. Escribes…', options: ['I attach you my CV.', 'Please find attached my CV.', 'My CV is attaching.', 'I send you attached CV.'], answer: 'Please find attached my CV.', explanation: 'Es la fórmula estándar para adjuntar.' },
    {
      type: 'match',
      prompt: 'Une cada frase con la parte del correo donde va.',
      pairs: [['Meeting on Friday', 'Subject'], ['Dear Mr. Brown,', 'Greeting'], ['I am writing to ask about…', 'Opening line'], ['Kind regards,', 'Closing']],
    },
    { type: 'order', prompt: 'Ordena la frase para terminar un correo.', words: ['I', 'look', 'forward', 'to', 'hearing', 'from', 'you'], explanation: 'Recuerda: "look forward to" + -ing.' },
    { type: 'order', prompt: 'Ordena la petición cortés.', words: ['Could', 'you', 'please', 'send', 'me', 'the', 'report'], explanation: '"Could you please + verbo" es una petición educada.' },
    { type: 'choice', prompt: 'A un compañero con quien tienes confianza le escribes:', options: ['To whom it may concern,', 'Dear Sir,', 'Hi Mark,', 'Dear Mr. Mark,'], answer: 'Hi Mark,', explanation: 'Informal: Hi + nombre.' },
  ],
}

export const directions: ExtraLesson = {
  id: 'direcciones',
  title: 'Calles, direcciones y cómo llegar',
  subtitle: 'Street, avenue, turn left, go straight',
  level: 'A1',
  category: 'practical',
  icon: '🗺️',
  minutes: 20,
  intro: 'Aprende a decir tu dirección, entender los nombres de las calles y pedir o dar indicaciones para llegar a un lugar.',
  sections: [
    {
      title: 'Tipos de vías',
      body: 'Street (St.): calle. Avenue (Ave.): avenida, normalmente más ancha. Road (Rd.): carretera o calle. Boulevard (Blvd.): bulevar. Lane: callejuela. Square: plaza. Highway: autopista.\nOtros lugares útiles: corner (esquina), block (cuadra), crosswalk (paso peatonal), traffic lights (semáforo), roundabout (glorieta), bridge (puente), intersection (cruce).',
    },
    {
      title: 'Cómo se dice una dirección',
      body: 'En inglés el número va ANTES del nombre de la calle: 25 Oak Street (no "Street Oak 25").\nEl número de la casa se lee como los años, de dos en dos: 1450 = fourteen fifty. 25 = twenty-five.\nApartamento: Apartment 4B (Apt. 4B). Piso: on the third floor.\nCódigo postal: zip code (EE. UU.) o postcode (Reino Unido).\nPara preguntar: What is your address? — My address is 25 Oak Street, apartment 3.\nPreposiciones: on + calle (I live on Oak Street), at + dirección exacta (I live at 25 Oak Street).',
      examples: [
        { en: 'I live at 742 Evergreen Terrace.', es: 'Vivo en el 742 de Evergreen Terrace.' },
        { en: 'The bank is on Fifth Avenue.', es: 'El banco está en la Quinta Avenida.' },
        { en: 'My office is on the second floor.', es: 'Mi oficina está en el segundo piso.' },
      ],
    },
    {
      title: 'Pedir indicaciones',
      body: 'Empieza con cortesía: Excuse me…\nExcuse me, where is the train station?\nHow can I get to the museum?\nIs there a pharmacy near here?\nIs it far from here? How long does it take to walk?',
    },
    {
      title: 'Dar indicaciones',
      body: 'Go straight (ahead): sigue derecho.\nTurn left / turn right: gira a la izquierda / derecha.\nTake the first / second street on the left: toma la primera / segunda calle a la izquierda.\nGo past the bank: pasa el banco.\nCross the street: cruza la calle.\nAt the corner / at the traffic lights: en la esquina / en el semáforo.\nIt\'s on your left / right: está a tu izquierda / derecha.\nPosición: next to (al lado de), opposite (enfrente de), between (entre), behind (detrás de), in front of (delante de), near (cerca de).',
      examples: [
        { en: 'Go straight and turn left at the traffic lights.', es: 'Sigue derecho y gira a la izquierda en el semáforo.' },
        { en: 'The pharmacy is next to the bank.', es: 'La farmacia está al lado del banco.' },
        { en: 'Take the second street on the right.', es: 'Toma la segunda calle a la derecha.' },
        { en: 'The museum is opposite the park.', es: 'El museo está enfrente del parque.' },
      ],
    },
  ],
  mistakes: [
    { wrong: 'Street Oak 25', right: '25 Oak Street', why: 'En inglés el número va antes del nombre de la calle.' },
    { wrong: 'Turn to the left in the corner.', right: 'Turn left at the corner.', why: 'Se dice "turn left" y "at the corner".' },
    { wrong: 'Where is the station? Is near?', right: 'Is it near?', why: 'En inglés la pregunta necesita sujeto: "it".' },
  ],
  exercises: [
    {
      type: 'match',
      prompt: 'Une cada indicación con su significado.',
      pairs: [['go straight', 'sigue derecho'], ['turn left', 'gira a la izquierda'], ['cross the street', 'cruza la calle'], ['next to', 'al lado de'], ['opposite', 'enfrente de'], ['traffic lights', 'semáforo']],
    },
    { type: 'choice', prompt: '¿Cómo se escribe correctamente la dirección?', options: ['Street Main 30', '30 Main Street', 'Main 30 Street', 'Street 30 Main'], answer: '30 Main Street', explanation: 'Número + nombre + tipo de vía.' },
    { type: 'choice', prompt: 'The café is ___ the bank and the school.', options: ['between', 'next', 'opposite of', 'behind of'], answer: 'between', explanation: '"Between… and…" = entre.' },
    { type: 'fill', prompt: 'Excuse me, how can I get ___ the airport?', answers: ['to'], explanation: '"Get to" = llegar a.' },
    { type: 'choice', prompt: 'I live ___ Oak Street.', options: ['in', 'on', 'at', 'to'], answer: 'on', explanation: 'Con el nombre de la calle: on.' },
    { type: 'listen', prompt: 'Escucha la dirección y escribe solo el número de la casa.', say: 'I live at fourteen fifty Park Avenue', answers: ['1450'], explanation: 'Los números de casa se leen de dos en dos: fourteen fifty = 1450.' },
    { type: 'order', prompt: 'Ordena la indicación.', words: ['Turn', 'right', 'at', 'the', 'traffic', 'lights'], explanation: '"Turn right at the traffic lights" = gira a la derecha en el semáforo.' },
    { type: 'order', prompt: 'Ordena la pregunta.', words: ['Is', 'there', 'a', 'pharmacy', 'near', 'here'], explanation: '"Is there…?" pregunta si existe algo cerca.' },
  ],
}
