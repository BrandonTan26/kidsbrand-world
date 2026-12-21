export interface RiddleItem {
  clue: string;
  hint: string;
  options: string[];
  answer: string;
  emoji: string;
}

export interface SentencePuzzleItem {
  target: string[];
  indo: string;
}

export const ENGLISH_RIDDLES: RiddleItem[] = [
  {
    clue: 'I am yellow and monkeys love to eat me. What am I?',
    hint: 'A curved fruit.',
    options: ['Banana', 'Apple', 'Carrot', 'Milk'],
    answer: 'Banana',
    emoji: '🍌',
  },
  {
    clue: 'I have four legs and I say "Meow". What am I?',
    hint: 'A cute pet at home.',
    options: ['Dog', 'Cat', 'Bird', 'Fish'],
    answer: 'Cat',
    emoji: '🐱',
  },
  {
    clue: 'I shine bright in the sky during the day. What am I?',
    hint: 'I give light and heat.',
    options: ['Moon', 'Star', 'Sun', 'Rain'],
    answer: 'Sun',
    emoji: '☀️',
  },
  {
    clue: 'You use me when it is raining outside. What am I?',
    hint: 'It keeps you dry.',
    options: ['Shoes', 'Umbrella', 'Hat', 'Book'],
    answer: 'Umbrella',
    emoji: '☂️',
  },
  {
    clue: 'I have a very long neck and I eat leaves from tall trees.',
    hint: 'A tall animal.',
    options: ['Lion', 'Giraffe', 'Tiger', 'Rabbit'],
    answer: 'Giraffe',
    emoji: '🦒',
  },
];

export const SENTENCE_PUZZLES: SentencePuzzleItem[] = [
  { target: ['I', 'am', 'happy', 'today'], indo: 'Saya senang hari ini.' },
  { target: ['She', 'reads', 'a', 'book'], indo: 'Dia membaca sebuah buku.' },
  { target: ['The', 'cat', 'is', 'cute'], indo: 'Kucing itu lucu.' },
  { target: ['We', 'love', 'learning', 'English'], indo: 'Kami suka belajar bahasa Inggris.' },
  { target: ['He', 'plays', 'in', 'the', 'park'], indo: 'Dia bermain di taman.' },
];

export const NUMBER_QUIZ_ITEMS = [
  { prompt: 'How many is 2 + 1?', spoken: 'Two plus one', options: ['Two', 'Three', 'Four', 'Five'], answer: 'Three', emoji: '3️⃣' },
  { prompt: 'How many is 5 + 2?', spoken: 'Five plus two', options: ['Six', 'Seven', 'Eight', 'Nine'], answer: 'Seven', emoji: '7️⃣' },
  { prompt: 'How many is 4 + 4?', spoken: 'Four plus four', options: ['Six', 'Seven', 'Eight', 'Ten'], answer: 'Eight', emoji: '8️⃣' },
  { prompt: 'How many is 10 - 5?', spoken: 'Ten minus five', options: ['Four', 'Five', 'Six', 'Three'], answer: 'Five', emoji: '5️⃣' },
  { prompt: 'How many is 6 + 4?', spoken: 'Six plus four', options: ['Eight', 'Nine', 'Ten', 'Seven'], answer: 'Ten', emoji: '🔟' },
];
