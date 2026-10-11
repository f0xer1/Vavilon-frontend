import { countOf } from '../plural';

const en = {
  noBooks: 'No books yet',
  chapters: (count: number) => countOf('en', count, { one: 'chapter', other: 'chapters' }),
  readOf: (read: number, total: number) => `${read} of ${total} read`,
  minutes: (count: number) => `~${count} min`,
  start: 'Start reading',
  continueWith: (title: string) => `Continue: ${title}`,
  readAgain: 'Read again from the start',
  markRead: 'Mark as read',
  read: 'Read',
  nextChapter: (title: string) => `Next: ${title}`,
  finished: 'This is the last chapter of the book.',
  backToBook: 'Back to the book',
  wordsBlock: (number: number) => `Words ${number}`,
  word: {
    loading: 'Looking up…',
    here: (text: string) => `here: ${text}`,
    expression: 'Expression',
    add: (text: string) => `Add “${text}” to cards`,
    added: (block: string) => `Added to “${block}”`,
    duplicate: 'Already in the cards of this book',
    undo: 'Undo',
    translateSentence: 'Translate the sentence',
    hideSentence: 'Hide the translation',
  },
  errors: {
    signedOut: 'Sign in to look up words',
    offline: 'No connection — try again online',
    limit: 'Daily lookup limit reached — try tomorrow',
    unavailable: 'Translation is unavailable right now',
  },
};

const uk: typeof en = {
  noBooks: 'Книжок поки немає',
  chapters: (count: number) =>
    countOf('uk', count, { one: 'розділ', few: 'розділи', many: 'розділів', other: 'розділу' }),
  readOf: (read: number, total: number) => `прочитано ${read} з ${total}`,
  minutes: (count: number) => `~${count} хв`,
  start: 'Почати читати',
  continueWith: (title: string) => `Продовжити: ${title}`,
  readAgain: 'Читати знову з початку',
  markRead: 'Позначити прочитаним',
  read: 'Прочитано',
  nextChapter: (title: string) => `Далі: ${title}`,
  finished: 'Це останній розділ книжки.',
  backToBook: 'До книжки',
  wordsBlock: (number: number) => `Слова ${number}`,
  word: {
    loading: 'Шукаю…',
    here: (text: string) => `тут: ${text}`,
    expression: 'Вираз',
    add: (text: string) => `Додати «${text}» до карток`,
    added: (block: string) => `Додано в «${block}»`,
    duplicate: 'Вже є в картках цієї книжки',
    undo: 'Скасувати',
    translateSentence: 'Перекласти речення',
    hideSentence: 'Сховати переклад',
  },
  errors: {
    signedOut: 'Увійди, щоб перекладати слова',
    offline: 'Немає зв’язку — спробуй, коли буде інтернет',
    limit: 'Денний ліміт перекладів вичерпано — спробуй завтра',
    unavailable: 'Переклад зараз недоступний',
  },
};

const pl: typeof en = {
  noBooks: 'Na razie nie ma książek',
  chapters: (count: number) =>
    countOf('pl', count, {
      one: 'rozdział',
      few: 'rozdziały',
      many: 'rozdziałów',
      other: 'rozdziału',
    }),
  readOf: (read: number, total: number) => `przeczytano ${read} z ${total}`,
  minutes: (count: number) => `~${count} min`,
  start: 'Zacznij czytać',
  continueWith: (title: string) => `Czytaj dalej: ${title}`,
  readAgain: 'Czytaj od początku',
  markRead: 'Oznacz jako przeczytany',
  read: 'Przeczytany',
  nextChapter: (title: string) => `Dalej: ${title}`,
  finished: 'To ostatni rozdział książki.',
  backToBook: 'Wróć do książki',
  wordsBlock: (number: number) => `Słowa ${number}`,
  word: {
    loading: 'Szukam…',
    here: (text: string) => `tutaj: ${text}`,
    expression: 'Wyrażenie',
    add: (text: string) => `Dodaj „${text}” do fiszek`,
    added: (block: string) => `Dodano do „${block}”`,
    duplicate: 'Już jest w fiszkach tej książki',
    undo: 'Cofnij',
    translateSentence: 'Przetłumacz zdanie',
    hideSentence: 'Ukryj tłumaczenie',
  },
  errors: {
    signedOut: 'Zaloguj się, aby tłumaczyć słowa',
    offline: 'Brak połączenia — spróbuj, gdy będzie internet',
    limit: 'Dzienny limit tłumaczeń wyczerpany — spróbuj jutro',
    unavailable: 'Tłumaczenie jest teraz niedostępne',
  },
};

export const reading = { en, uk, pl };
