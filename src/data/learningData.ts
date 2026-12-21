TypeScript
import { AgeGroupId } from '../types';

export interface AlphabetItem {
  letter: string;
  word: string;
  indo: string;
  emoji: string;
  sentence: string;
}

export interface VocabItem {
  id: string;
  word: string;
  indo: string;
  emoji: string;
  sentence: string;
}

export interface VocabCategory {
  id: string;
  title: string;
  emoji: string;
  items: VocabItem[];
}

export interface GrammarLesson {
  id: string;
  title: string;
  ageGroups: AgeGroupId[];
  explanation: string;
  examples: { en: string; id: string }[];
  question: string;
  options: string[];
  answer: string;
}

export interface ReadingStory {
  id: string;
  title: string;
  emoji: string;
  ageGroups: AgeGroupId[];
  enText: string;
  idText: string;
  question: string;
  options: string[];
  answer: string;
}

export const ALPHABET_DATA: AlphabetItem[] = [
  { letter: 'A', word: 'Apple', indo: 'Apel', emoji: '🍎', sentence: 'I eat a red apple.' },
  { letter: 'B', word: 'Ball', indo: 'Bola', emoji: '⚽', sentence: 'The ball is round.' },
  { letter: 'C', word: 'Cat', indo: 'Kucing', emoji: '🐱', sentence: 'The cat is cute.' },
  { letter: 'D', word: 'Dog', indo: 'Anjing', emoji: '🐶', sentence: 'My dog loves to run.' },
  { letter: 'E', word: 'Elephant', indo: 'Gajah', emoji: '🐘', sentence: 'The elephant is big.' },
  { letter: 'F', word: 'Fish', indo: 'Ikan', emoji: '🐟', sentence: 'Fish swim in the water.' },
  { letter: 'G', word: 'Giraffe', indo: 'Jerapah', emoji: '🦒', sentence: 'The giraffe has a long neck.' },
  { letter: 'H', word: 'House', indo: 'Rumah', emoji: '🏠', sentence: 'This is my house.' },
  { letter: 'I', word: 'Ice cream', indo: 'Es krim', emoji: '🍦', sentence: 'Ice cream is sweet.' },
  { letter: 'J', word: 'Juice', indo: 'Jus', emoji: '🧃', sentence: 'I drink orange juice.' },
  { letter: 'K', word: 'Kite', indo: 'Layang-layang', emoji: '🪁', sentence: 'The kite flies high.' },
  { letter: 'L', word: 'Lion', indo: 'Singa', emoji: '🦁', sentence: 'The lion is strong.' },
  { letter: 'M', word: 'Moon', indo: 'Bulan', emoji: '🌙', sentence: 'I see the moon at night.' },
  { letter: 'N', word: 'Notebook', indo: 'Buku catatan', emoji: '📓', sentence: 'Write in your notebook.' },
  { letter: 'O', word: 'Orange', indo: 'Jeruk', emoji: '🍊', sentence: 'This orange is fresh.' },
  { letter: 'P', word: 'Penguin', indo: 'Penguin', emoji: '🐧', sentence: 'The penguin loves cold.' },
  { letter: 'Q', word: 'Queen', indo: 'Ratu', emoji: '👑', sentence: 'The queen wears a crown.' },
  { letter: 'R', word: 'Rainbow', indo: 'Pelangi', emoji: '🌈', sentence: 'Look at the rainbow!' },
  { letter: 'S', word: 'Sun', indo: 'Matahari', emoji: '☀️', sentence: 'The sun is bright.' },
  { letter: 'T', word: 'Tiger', indo: 'Harimau', emoji: '🐯', sentence: 'The tiger runs fast.' },
  { letter: 'U', word: 'Umbrella', indo: 'Payung', emoji: '☂️', sentence: 'Bring your umbrella.' },
  { letter: 'V', word: 'Violin', indo: 'Biola', emoji: '🎻', sentence: 'She plays the violin.' },
  { letter: 'W', word: 'Watermelon', indo: 'Semangka', emoji: '🍉', sentence: 'Watermelon is juicy.' },
  { letter: 'X', word: 'Xylophone', indo: 'Xilofon', emoji: '🎹', sentence: 'Play the xylophone.' },
  { letter: 'Y', word: 'Yo-yo', indo: 'Yoyo', emoji: '🪀', sentence: 'I have a red yo-yo.' },
  { letter: 'Z', word: 'Zebra', indo: 'Zebra', emoji: '🦓', sentence: 'The zebra has stripes.' },
];

export const VOCAB_CATEGORIES: VocabCategory[] = [
  {
    id: 'animals',
    title: 'Animals',
    emoji: '🐾',
    items: [
      { id: 'cat', word: 'Cat', indo: 'Kucing', emoji: '🐱', sentence: 'The cat sleeps on the sofa.' },
      { id: 'dog', word: 'Dog', indo: 'Anjing', emoji: '🐶', sentence: 'The dog is friendly.' },
      { id: 'rabbit', word: 'Rabbit', indo: 'Kelinci', emoji: '🐰', sentence: 'The rabbit eats carrots.' },
      { id: 'bird', word: 'Bird', indo: 'Burung', emoji: '🐦', sentence: 'The bird can fly.' },
    ],
  },
  {
    id: 'fruits',
    title: 'Fruits',
    emoji: '🍓',
    items: [
      { id: 'apple', word: 'Apple', indo: 'Apel', emoji: '🍎', sentence: 'I like red apples.' },
      { id: 'banana', word: 'Banana', indo: 'Pisang', emoji: '🍌', sentence: 'The banana is yellow.' },
      { id: 'mango', word: 'Mango', indo: 'Mangga', emoji: '🥭', sentence: 'Mango tastes very sweet.' },
      { id: 'grape', word: 'Grape', indo: 'Anggur', emoji: '🍇', sentence: 'These grapes are purple.' },
    ],
  },
  {
    id: 'vegetables',
    title: 'Vegetables',
    emoji: '🥕',
    items: [
      { id: 'carrot', word: 'Carrot', indo: 'Wortel', emoji: '🥕', sentence: 'Carrots are good for eyes.' },
      { id: 'broccoli', word: 'Broccoli', indo: 'Brokoli', emoji: '🥦', sentence: 'Broccoli is green.' },
      { id: 'corn', word: 'Corn', indo: 'Jagung', emoji: '🌽', sentence: 'We eat sweet corn.' },
      { id: 'tomato', word: 'Tomato', indo: 'Tomat', emoji: '🍅', sentence: 'The tomato is red.' },
    ],
  },
  {
    id: 'colors',
    title: 'Colors',
    emoji: '🎨',
    items: [
      { id: 'red', word: 'Red', indo: 'Merah', emoji: '🔴', sentence: 'My bag is red.' },
      { id: 'blue', word: 'Blue', indo: 'Biru', emoji: '🔵', sentence: 'The sky is blue.' },
      { id: 'yellow', word: 'Yellow', indo: 'Kuning', emoji: '🟡', sentence: 'The sun is yellow.' },
      { id: 'green', word: 'Green', indo: 'Hijau', emoji: '🟢', sentence: 'The leaf is green.' },
    ],
  },
  {
    id: 'numbers',
    title: 'Numbers',
    emoji: '🔢',
    items: [
      { id: 'one', word: 'One', indo: 'Satu', emoji: '1️⃣', sentence: 'I have one nose.' },
      { id: 'two', word: 'Two', indo: 'Dua', emoji: '2️⃣', sentence: 'I have two eyes.' },
      { id: 'five', word: 'Five', indo: 'Lima', emoji: '5️⃣', sentence: 'I have five fingers.' },
      { id: 'ten', word: 'Ten', indo: 'Sepuluh', emoji: '🔟', sentence: 'Count from one to ten.' },
    ],
  },
  {
    id: 'family',
    title: 'Family',
    emoji: '👨‍👩‍👧‍👦',
    items: [
      { id: 'mother', word: 'Mother', indo: 'Ibu', emoji: '👩', sentence: 'I love my mother.' },
      { id: 'father', word: 'Father', indo: 'Ayah', emoji: '👨', sentence: 'My father drives a car.' },
      { id: 'sister', word: 'Sister', indo: 'Saudara perempuan', emoji: '👧', sentence: 'My sister likes drawing.' },
      { id: 'brother', word: 'Brother', indo: 'Saudara laki-laki', emoji: '👦', sentence: 'My brother plays soccer.' },
    ],
  },
  {
    id: 'school',
    title: 'School',
    emoji: '🏫',
    items: [
      { id: 'book', word: 'Book', indo: 'Buku', emoji: '📘', sentence: 'Open your book.' },
      { id: 'pencil', word: 'Pencil', indo: 'Pensil', emoji: '✏️', sentence: 'I write with a pencil.' },
      { id: 'teacher', word: 'Teacher', indo: 'Guru', emoji: '👩‍🏫', sentence: 'My teacher is kind.' },
      { id: 'bag', word: 'Bag', indo: 'Tas', emoji: '🎒', sentence: 'My bag is heavy.' },
    ],
  },
  {
    id: 'food_drinks',
    title: 'Food & Drinks',
    emoji: '🍔',
    items: [
      { id: 'rice', word: 'Rice', indo: 'Nasi', emoji: '🍚', sentence: 'I eat rice for lunch.' },
      { id: 'bread', word: 'Bread', indo: 'Roti', emoji: '🍞', sentence: 'Bread is soft and tasty.' },
      { id: 'milk', word: 'Milk', indo: 'Susu', emoji: '🥛', sentence: 'I drink milk every morning.' },
      { id: 'water', word: 'Water', indo: 'Air', emoji: '💧', sentence: 'Drink enough water.' },
    ],
  },
  {
    id: 'transportation',
    title: 'Transportation',
    emoji: '🚗',
    items: [
      { id: 'car', word: 'Car', indo: 'Mobil', emoji: '🚗', sentence: 'The car moves fast.' },
      { id: 'bus', word: 'Bus', indo: 'Bus', emoji: '🚌', sentence: 'I go to school by bus.' },
      { id: 'bicycle', word: 'Bicycle', indo: 'Sepeda', emoji: '🚲', sentence: 'I ride my bicycle.' },
      { id: 'airplane', word: 'Airplane', indo: 'Pesawat', emoji: '✈️', sentence: 'The airplane flies in the sky.' },
    ],
  },
  {
    id: 'body_parts',
    title: 'Body Parts',
    emoji: '🙋',
    items: [
      { id: 'eye', word: 'Eye', indo: 'Mata', emoji: '👁️', sentence: 'I see with my eyes.' },
      { id: 'ear', word: 'Ear', indo: 'Telinga', emoji: '👂', sentence: 'I listen with my ears.' },
      { id: 'hand', word: 'Hand', indo: 'Tangan', emoji: '✋', sentence: 'Wash your hands.' },
      { id: 'foot', word: 'Foot', indo: 'Kaki', emoji: '🦶', sentence: 'Kick the ball with your foot.' },
    ],
  },
  {
    id: 'clothes',
    title: 'Clothes',
    emoji: '👕',
    items: [
      { id: 'shirt', word: 'Shirt', indo: 'Baju', emoji: '👕', sentence: 'He wears a blue shirt.' },
      { id: 'dress', word: 'Dress', indo: 'Gaun', emoji: '👗', sentence: 'Her dress is pretty.' },
      { id: 'hat', word: 'Hat', indo: 'Topi', emoji: '🧢', sentence: 'Wear your hat outside.' },
      { id: 'shoes', word: 'Shoes', indo: 'Sepatu', emoji: '👟', sentence: 'My shoes are clean.' },
    ],
  },
  {
    id: 'nature',
    title: 'Nature',
    emoji: '🌳',
    items: [
      { id: 'tree', word: 'Tree', indo: 'Pohon', emoji: '🌳', sentence: 'The tree is tall.' },
      { id: 'flower', word: 'Flower', indo: 'Bunga', emoji: '🌸', sentence: 'The flower smells nice.' },
      { id: 'rain', word: 'Rain', indo: 'Hujan', emoji: '🌧️', sentence: 'I love the sound of rain.' },
      { id: 'star', word: 'Star', indo: 'Bintang', emoji: '⭐', sentence: 'Stars shine at night.' },
    ],
  },
  {
    id: 'professions',
    title: 'Professions',
    emoji: '👷',
    items: [
      { id: 'doctor', word: 'Doctor', indo: 'Dokter', emoji: '👨‍⚕️', sentence: 'The doctor helps sick people.' },
      { id: 'chef', word: 'Chef', indo: 'Koki', emoji: '👨‍🍳', sentence: 'The chef cooks delicious food.' },
      { id: 'pilot', word: 'Pilot', indo: 'Pilot', emoji: '👨‍✈️', sentence: 'The pilot flies a plane.' },
      { id: 'police', word: 'Police Officer', indo: 'Polisi', emoji: '👮', sentence: 'The police officer keeps us safe.' },
    ],
  },
  {
    id: 'daily_activities',
    title: 'Daily Activities',
    emoji: '⏰',
    items: [
      { id: 'wake_up', word: 'Wake up', indo: 'Bangun tidur', emoji: '🌅', sentence: 'I wake up at six.' },
      { id: 'study', word: 'Study', indo: 'Belajar', emoji: '📚', sentence: 'I study English every day.' },
      { id: 'play', word: 'Play', indo: 'Bermain', emoji: '⚽', sentence: 'We play in the park.' },
      { id: 'sleep', word: 'Sleep', indo: 'Tidur', emoji: '😴', sentence: 'I sleep at nine o clock.' },
    ],
  },
  {
    id: 'household',
    title: 'Household Objects',
    emoji: '🛋️',
    items: [
      { id: 'chair', word: 'Chair', indo: 'Kursi', emoji: '🪑', sentence: 'Please sit on the chair.' },
      { id: 'bed', word: 'Bed', indo: 'Tempat tidur', emoji: '🛏️', sentence: 'Make your bed.' },
      { id: 'lamp', word: 'Lamp', indo: 'Lampu', emoji: '💡', sentence: 'Turn on the lamp.' },
      { id: 'clock', word: 'Clock', indo: 'Jam', emoji: '🕰️', sentence: 'Look at the clock.' },
    ],
  },
];

export const GRAMMAR_LESSONS: GrammarLesson[] = [
  {
    id: 'to_be_basic',
    title: 'I am / You are / He is / She is',
    ageGroups: ['3-4', '5-6', '7-8'],
    explanation: 'Gunakan "am" untuk I, "are" untuk You/We/They, dan "is" untuk He/She/It.',
    examples: [
      { en: 'I am happy.', id: 'Saya senang.' },
      { en: 'You are my friend.', id: 'Kamu temanku.' },
      { en: 'He is tall.', id: 'Dia (laki-laki) tinggi.' },
      { en: 'She is kind.', id: 'Dia (perempuan) baik.' },
    ],
    question: 'She ___ a good student.',
    options: ['am', 'is', 'are'],
    answer: 'is',
  },
  {
    id: 'this_that',
    title: 'This is / That is',
    ageGroups: ['3-4', '5-6', '7-8'],
    explanation: 'Gunakan "This is" untuk benda dekat, dan "That is" untuk benda jauh.',
    examples: [
      { en: 'This is my book.', id: 'Ini bukuku.' },
      { en: 'That is a big tree.', id: 'Itu pohon besar.' },
    ],
    question: '___ is my pencil right here in my hand.',
    options: ['This', 'That', 'Are'],
    answer: 'This',
  },
  {
    id: 'singular_plural',
    title: 'Singular and Plural',
    ageGroups: ['7-8', '9-10'],
    explanation: 'Tambahkan "-s" atau "-es" untuk menunjukkan benda lebih dari satu.',
    examples: [
      { en: 'One cat → Two cats', id: 'Satu kucing → Dua kucing' },
      { en: 'One box → Three boxes', id: 'Satu kotak → Tiga kotak' },
    ],
    question: 'I have three ___ on my desk.',
    options: ['book', 'books', 'bookes'],
    answer: 'books',
  },
  {
    id: 'simple_present',
    title: 'Simple Present Tense',
    ageGroups: ['9-10', '11-12'],
    explanation: 'Dipakai untuk kebiasaan sehari-hari. Untuk He/She/It tambahkan -s/-es pada kata kerja.',
    examples: [
      { en: 'I play football every Sunday.', id: 'Saya bermain bola setiap Minggu.' },
      { en: 'She reads a book every night.', id: 'Dia membaca buku setiap malam.' },
    ],
    question: 'My brother ___ to school by bicycle.',
    options: ['go', 'goes', 'going'],
    answer: 'goes',
  },
  {
    id: 'past_tense',
    title: 'Simple Past Tense',
    ageGroups: ['11-12'],
    explanation: 'Digunakan untuk kegiatan yang sudah terjadi di masa lalu (yesterday, last week).',
    examples: [
      { en: 'I visited my grandma yesterday.', id: 'Saya mengunjungi nenek kemarin.' },
      { en: 'They played in the park last Sunday.', id: 'Mereka bermain di taman Minggu lalu.' },
    ],
    question: 'We ___ a fun movie last night.',
    options: ['watch', 'watched', 'watching'],
    answer: 'watched',
  },
];

export const READING_STORIES: ReadingStory[] = [
  {
    id: 'sunny_park',
    title: 'A Sunny Day at the Park',
    emoji: '🌳',
    ageGroups: ['3-4', '5-6', '7-8'],
    enText:
      'Leo the lion goes to the park on Sunday. The sky is blue and the sun is bright. He plays with a red ball and eats a sweet apple. Leo is very happy!',
    idText:
      'Leo si singa pergi ke taman pada hari Minggu. Langit berwarna biru dan matahari cerah. Dia bermain bola merah dan makan apel manis. Leo sangat senang!',
    question: 'What color is Leo’s ball?',
    options: ['Red', 'Blue', 'Green'],
    answer: 'Red',
  },
  {
    id: 'milo_library',
    title: 'Milo Loves Reading',
    emoji: '📚',
    ageGroups: ['7-8', '9-10', '11-12'],
    enText:
      'Every Friday after school, Milo visits the library. He borrows two interesting books about animals and space. Reading helps him learn many new English words every week.',
    idText:
      'Setiap hari Jumat sepulang sekolah, Milo mengunjungi perpustakaan. Dia meminjam dua buku menarik tentang hewan dan luar angkasa. Membaca membantunya belajar banyak kosakata bahasa Inggris baru setiap minggu.',
    question: 'When does Milo visit the library?',
    options: ['Every Monday', 'Every Friday', 'Every Sunday'],
    answer: 'Every Friday',
  },
];

export const SPEAKING_PHRASES = [
  { id: 'sp1', en: 'Good morning!', id: 'Selamat pagi!', emoji: '🌅' },
  { id: 'sp2', en: 'Thank you very much!', id: 'Terima kasih banyak!', emoji: '🙏' },
  { id: 'sp3', en: 'What is your name?', id: 'Siapa namamu?', emoji: '😊' },
  { id: 'sp4', en: 'I love learning English!', id: 'Aku suka belajar bahasa Inggris!', emoji: '⭐' },
  { id: 'sp5', en: 'See you tomorrow!', id: 'Sampai jumpa besok!', emoji: '👋' },
];
