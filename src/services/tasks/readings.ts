import type { CEFRLevel } from '../../types'

// Lecturas propias de FrizzSpeak para los días pares: cuentos, poemas, cartas y
// artículos escritos para cada nivel y relacionados con el tema del día.

export type ReadingGenre = 'Cuento' | 'Poema' | 'Carta' | 'Artículo' | 'Ensayo'

export interface Reading {
  title: string
  genre: ReadingGenre
  text: string
  question: string
}

export const READINGS: Record<CEFRLevel, Record<number, Reading>> = {
  A1: {
    2: {
      title: 'New Friends at School',
      genre: 'Cuento',
      text: `Hi! My name is Sofia. I am from Colombia and I am twenty years old. I study English at a school in London.

In my class there are five students. Kenji is from Japan. He is very funny. Amira and her sister Leila are from Egypt. They are friendly and kind. Lucas is from Brazil. He loves football.

Our teacher is Mrs Brown. She is English. She is patient and she always smiles.

At lunch, we sit together. We speak English because it is our only common language. Kenji teaches me words in Japanese, and I teach him words in Spanish.

I am far from my family, but I am happy. I have new friends from all over the world!`,
      question: 'Where are Sofia\'s classmates from? Which person do you like, and why? Write 2 or 3 short sentences.',
    },
    4: {
      title: 'My Monday',
      genre: 'Poema',
      text: `I wake up at six,
I open my eyes,
I drink my coffee
and look at the skies.

I take a shower,
I brush my hair,
I catch the bus
and find a chair.

I work all day,
I write and I read,
I eat my lunch,
it's all I need.

At seven I'm home,
I cook some rice,
I call my mother,
she's always nice.

At ten I'm tired,
I read in bed,
I close my book
and rest my head.`,
      question: 'What does the person in the poem do every day? Write three things, and one thing you do too.',
    },
    6: {
      title: 'A Letter to My Teacher',
      genre: 'Carta',
      text: `Dear Ms Taylor,

My name is Diego and I am your new student. I am thirty-two years old and I am from Mexico. I am a nurse.

I want to learn English for three reasons. First, many patients at my hospital speak only English. Second, my sister lives in Canada and her children speak English. I want to talk with them! Third, I love music in English and I want to understand the songs.

English is difficult for me. The pronunciation is very hard. But I practise every day for twenty minutes. I listen to podcasts on the bus and I write new words in a notebook.

See you on Monday!

Best wishes,
Diego`,
      question: 'Why does Diego want to learn English? And you, why do you study English? Write 2 or 3 short sentences.',
    },
  },
  A2: {
    2: {
      title: 'The Lost Suitcase',
      genre: 'Cuento',
      text: `Last summer, Marta flew from Bogotá to Lisbon for her first holiday in Europe. She was very excited. But at the airport she waited and waited, and her suitcase never came.

"I'm sorry," said the woman at the desk. "Your suitcase went to Lima. It will arrive in two days."

Marta had only her small backpack: a phone, a book and one T-shirt. At first she was angry. Then she decided to enjoy the city anyway. She bought a cheap dress at a market, walked along the river and ate the famous custard tarts. She even met two friendly Italian travellers in a café, and they visited a castle together.

Two days later, the suitcase arrived at her hotel. Marta laughed when she opened it. "I didn't need all these clothes!" she said.

Now, when she travels, she always takes a small bag, and a lot of patience.`,
      question: 'What happened to Marta\'s suitcase, and what did she do in Lisbon? What would you do in her situation?',
    },
    4: {
      title: 'Five Small Habits for a Healthier Life',
      genre: 'Artículo',
      text: `You don't need a gym or an expensive diet to be healthier. Small changes can make a big difference. Here are five easy ideas.

1. Drink more water. Many people drink too little. Keep a bottle on your desk and drink a glass before every meal.

2. Walk every day. Take the stairs, not the lift, or get off the bus one stop early. Thirty minutes of walking is good for your heart.

3. Sleep well. Adults need seven to nine hours of sleep. Try to go to bed at the same time every night, and put your phone away an hour before.

4. Eat more fruit and vegetables. Add one vegetable to every lunch, and have fruit as a snack instead of biscuits.

5. Talk to people. Health is not only your body. Calling a friend or having dinner with your family is good for your mind too.

Start with one habit this week. When it is easy, add another one.`,
      question: 'Write two ideas from the article. Which one is easy for you, and which one is difficult? Why?',
    },
    6: {
      title: 'My First Day at Work',
      genre: 'Cuento',
      text: `I was very nervous on my first day at the bakery. I got up at four o'clock in the morning because work started at five. It was dark and cold outside.

My boss, Mr Rossi, was a big man with a loud voice. At first I was a bit scared of him. He showed me the kitchen and gave me a white apron. "Today you watch and help," he said.

I carried bags of flour, cleaned the tables and put the bread in the shop window. At seven, the first customers came in. I made a mistake with the change and gave a woman too much money. I felt terrible, but she came back and returned it. Mr Rossi just smiled.

At the end of the day, he gave me a warm croissant. "You worked hard," he said. "See you tomorrow."

I was tired, but I felt proud. Now, two years later, I make the bread myself.`,
      question: 'How did the writer feel on the first day, and why? What happened? Did you ever have a first day like this?',
    },
  },
  B1: {
    2: {
      title: 'Reply All',
      genre: 'Cuento',
      text: `"Hi everyone, just a reminder that the team meeting is on Friday at 10 a.m. in Room 4. Please bring your monthly reports. Laura."

The email went to all 148 people in the company. Ten minutes later, Daniel, a junior designer, opened it. He wanted to write privately to his friend Sam, so he typed quickly:

"Another boring meeting! Laura talks for two hours and nobody listens. I'll bring my report and a pillow."

He clicked "Send", and then he saw it. He hadn't clicked "Reply". He had clicked "Reply All". His message had gone to 148 people, including Laura and the company director.

Daniel's face went red. He thought about pretending to be sick, or even leaving the company. Instead, he decided to be honest. He walked to Laura's office and apologised.

To his surprise, Laura laughed. "Honestly, you're right," she said. "Our meetings are too long. Why don't you help me plan a shorter one?"

On Friday the meeting lasted only thirty minutes. Since then, Daniel always reads an email twice before sending it, and he checks who it is going to three times.`,
      question: 'What mistake did Daniel make, and how did he solve it? What lesson does the story teach about writing emails at work?',
    },
    4: {
      title: 'The Price of a Hat',
      genre: 'Cuento',
      text: `On her last day in Cartagena, Emma, a tourist from Canada, saw a beautiful straw hat at a market stall.

"How much is it?" she asked.

"Eighty thousand pesos," said the seller, an old man called Don Ramiro.

Emma knew that people usually negotiate in markets, but she felt uncomfortable. Still, she tried. "That's a bit expensive. Could you do forty?"

Don Ramiro shook his head and smiled. "Forty? This hat is made by hand. My wife needs three days to make one. Seventy."

Emma thought for a moment. She didn't want to pay too much, but she didn't want to be unfair either. "What if I buy two, one for me and one for my mother, for a hundred and twenty?"

The old man laughed. "You are a good negotiator. A hundred and thirty, and I'll give you a bracelet for your mother too."

"Deal!" said Emma.

Walking back to her hotel, she realised that they were both happy. She had paid a fair price, Don Ramiro had sold two hats instead of one, and she had a story to tell. Good negotiation, she thought, isn't about winning. It's about finding a solution that works for everyone.`,
      question: 'How did Emma and Don Ramiro reach an agreement? What did Emma learn about negotiation, and do you agree with her?',
    },
    6: {
      title: 'What Geese Can Teach Us',
      genre: 'Artículo',
      text: `Every autumn, geese fly thousands of kilometres to warmer places. If you look up at the sky, you will notice that they fly in a "V" shape. Scientists have discovered that this is not an accident.

When a goose moves its wings, it creates air that helps the bird behind it. Thanks to this, the whole group can fly much further than one goose flying alone.

Flying at the front of the V is the hardest job. When the leading goose gets tired, it moves to the back and another goose takes its place. No goose leads all the time.

There is also a popular story that the geese at the back make noise to encourage the ones at the front, and that if a goose is sick, others stay with it until it can fly again. It may not be completely true, but it is a nice idea.

Many companies use the geese to explain teamwork. A team works best when people share a common goal, take turns doing the difficult jobs, encourage each other and don't leave anyone behind.`,
      question: 'Why do geese fly in a V? Which idea about teamwork in the text do you think is the most important, and why?',
    },
  },
  B2: {
    2: {
      title: 'Should Homework Be Banned?',
      genre: 'Artículo',
      text: `Few topics divide parents, teachers and students as much as homework. In some countries, children spend more than ten hours a week on it; in others, schools have almost abolished it. So, should homework be banned?

Those who support homework argue that it builds discipline and responsibility. Practising at home, they say, helps students remember what they learned in class, and it gives parents a window into their children's education. For older students, independent study is also good preparation for university.

Critics, however, point out that too much homework causes stress, steals time from sport, family and sleep, and increases inequality: a child with a quiet room and educated parents has a clear advantage over one who has to look after younger siblings. Some research suggests that, for young children in particular, the benefits are small.

Perhaps the real question is not whether homework should exist, but what kind of homework is worth doing. A short, meaningful task, such as reading a story, interviewing a grandparent or listening to a song in another language, may achieve more than hours of repetitive exercises.

The debate is far from over.`,
      question: 'Summarise the arguments for and against homework. Which side convinces you more, and why? Give an example from your own experience.',
    },
    4: {
      title: 'The Silence in Helsinki',
      genre: 'Cuento',
      text: `When Andrés moved from Medellín to Helsinki for a new job, he expected the cold weather. What he didn't expect was the silence.

In his first meeting, he presented an idea and waited for a reaction. Nobody said anything for what felt like an eternity. Back home, a silence like that would have meant everyone hated his proposal. He started talking faster, adding explanations and apologising for things nobody had criticised.

After the meeting, his colleague Aino took him aside. "Your idea was good," she said. "We were just thinking about it. For us, silence means we're taking you seriously."

There were other surprises too. When he greeted the receptionist with a warm hug, she looked terrified. On the other hand, people were extremely punctual, said exactly what they meant and kept every promise.

Months later, Andrés laughed about his first weeks. He had learned to enjoy a comfortable pause before answering, and his colleagues had started to enjoy his long, enthusiastic coffee breaks.

"Neither way is better," he told a new colleague from Brazil. "Just remember that the same gesture can mean completely different things in different places."`,
      question: 'What misunderstandings did Andrés have, and why did they happen? Have you ever experienced a cultural difference like this?',
    },
    6: {
      title: 'Why We Say Yes',
      genre: 'Artículo',
      text: `Why do we sometimes buy things we never planned to buy, or agree to favours we would rather refuse? In his famous book Influence, the psychologist Robert Cialdini described several principles that make people say yes. Here are four of them.

Reciprocity. When someone gives us something, we feel we should give something back. That is why supermarkets offer free samples, and why a small gift can make a request more successful.

Social proof. When we are unsure, we look at what other people do. A restaurant full of customers seems better than an empty one, and phrases like "our most popular product" work for the same reason.

Scarcity. Things seem more valuable when they are rare or about to disappear. "Only three tickets left!" and "Offer ends tonight" push us to decide quickly.

Authority. We tend to trust experts, uniforms and titles, sometimes without checking whether the expert is right.

These principles are not good or bad in themselves. A charity can use them to save lives, and a dishonest seller can use them to trick us. Knowing how they work helps us persuade others honestly, and notice when someone is persuading us.`,
      question: 'Explain two of the principles in your own words, with an example from your life or from advertising. Is persuasion good or bad, in your opinion?',
    },
  },
  C1: {
    2: {
      title: 'The Second Pair of Eyes',
      genre: 'Ensayo',
      text: `Every researcher knows the feeling: you have spent two years on an experiment, written the paper with enormous care and sent it to a journal. Weeks later, the reviews arrive. One reviewer calls your method "unconvincing"; another lists seventeen problems, some of which you had never considered.

This process, known as peer review, is the backbone of modern science. Before research is published, other experts scrutinise it anonymously, checking whether the methods are sound and the conclusions justified. It is designed to filter out errors, exaggerations and, occasionally, outright fraud.

Yet the system is far from perfect. Reviewers are unpaid and overworked; they may be biased against unconventional ideas or against authors from less prestigious institutions. Flawed studies slip through, while original work is sometimes rejected.

Still, the underlying principle deserves to be defended, and not only in science. Whether we are writing an essay, a business plan or an email to our boss, a second pair of eyes catches what we cannot see. The real skill lies not in avoiding criticism, but in receiving it without taking it personally, and in giving it with the honesty and kindness we would wish for ourselves.`,
      question: 'Write a short critical summary: what peer review is, its main weaknesses, and whether you agree that a "second pair of eyes" is useful in everyday life.',
    },
    4: {
      title: "The Ambassador's Tea",
      genre: 'Cuento',
      text: `The negotiations had collapsed twice already. On one side of the table sat the northern delegation, demanding access to the river; on the other, the southern delegation, who regarded any concession as a betrayal of their ancestors.

Ambassador Elena Vargas, the neutral mediator, had been warned that the third round would be the last. Instead of opening with the disputed map, she did something that puzzled everyone. She asked each side to describe what the river meant to them, not legally, but personally.

The northern minister spoke of the droughts that had ruined his grandfather's farm. The southern general, famous for his temper, talked quietly about fishing there with his daughter. Then Vargas served tea and said nothing for a long time.

When the talks resumed, the tone had changed. Nobody had abandoned their position, but each side now understood the fears behind the other's demands. A shared water commission, unthinkable a week earlier, was proposed by the general himself.

Asked about her strategy, Vargas shrugged. "People say diplomacy is the art of saying 'nice doggie' until you find a rock," she said. "I prefer to see it as the art of making the other side feel heard. Nobody compromises with someone who isn't listening."`,
      question: "Analyse Ambassador Vargas's strategy: why did it work? Do you agree with her view of diplomacy, and could it work in your own life?",
    },
    6: {
      title: 'Ethos, Pathos, Logos',
      genre: 'Ensayo',
      text: `More than two thousand years ago, Aristotle identified three ways in which a speaker can persuade an audience, and his framework remains surprisingly useful.

The first is ethos, the credibility of the speaker. We are more inclined to believe a doctor talking about health than a stranger, and a speaker who seems honest and competent has won half the battle before saying anything substantial.

The second is pathos, the appeal to emotion. A charity that shows a photograph of a single child will often raise more money than one presenting statistics about millions. Emotion is not the enemy of reason; it is frequently what moves people to act on what they already know.

The third is logos, the appeal to logic: evidence, examples and reasoning. Without it, an argument may be moving but fragile, collapsing as soon as someone asks for proof.

The most memorable speeches combine all three. When Martin Luther King Jr. described his dream in 1963, his authority, the emotional force of his images and his appeal to America's founding promises worked together.

Rhetoric has a bad reputation, but the problem is not persuasion itself; it is persuasion without truth.`,
      question: 'Explain ethos, pathos and logos in your own words. Think of an advert, a speech or a conversation you know: which of the three did it use most, and was it effective?',
    },
  },
}

const READINGS_BY_TITLE = new Map(
  Object.values(READINGS).flatMap(byDay => Object.values(byDay)).map(r => [r.title, r]),
)

export function readingFor(title: string): Reading | undefined {
  return READINGS_BY_TITLE.get(title)
}

/** Artículos de Wikipedia que se asignaban antes, con el día que ocupaban. */
export const LEGACY_ARTICLE_DAYS: Record<string, number> = {
  Nationality: 2, Habit: 4, 'English language': 6,
  Vacation: 2, Health: 4, Employment: 6,
  Email: 2, Negotiation: 4, Teamwork: 6,
  Debate: 2, 'Cross-cultural communication': 4, Persuasion: 6,
  'Peer review': 2, Diplomacy: 4, Rhetoric: 6,
}
