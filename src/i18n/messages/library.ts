const en = {
  title: 'Library',
  tabs: { courses: 'Courses', books: 'Books' },
  courses: 'Courses',
  blocks: 'Blocks',
  blocksWithoutCourse: 'Blocks without a course',
  empty: {
    title: 'Library is empty',
    description:
      'A course is a folder of blocks. A block is a set of cards and notes that goes into the review schedule.',
    newCourse: 'New course',
    newBlock: 'New block',
  },
};

const uk: typeof en = {
  title: 'Бібліотека',
  tabs: { courses: 'Курси', books: 'Книжки' },
  courses: 'Курси',
  blocks: 'Блоки',
  blocksWithoutCourse: 'Блоки без курсу',
  empty: {
    title: 'Бібліотека порожня',
    description:
      'Курс — це папка з блоками. Блок — набір карток і нотаток, який потрапляє в розклад повторень.',
    newCourse: 'Новий курс',
    newBlock: 'Новий блок',
  },
};

const pl: typeof en = {
  title: 'Biblioteka',
  tabs: { courses: 'Kursy', books: 'Książki' },
  courses: 'Kursy',
  blocks: 'Bloki',
  blocksWithoutCourse: 'Bloki bez kursu',
  empty: {
    title: 'Biblioteka jest pusta',
    description:
      'Kurs to folder z blokami. Blok to zestaw fiszek i notatek, który trafia do planu powtórek.',
    newCourse: 'Nowy kurs',
    newBlock: 'Nowy blok',
  },
};

export const library = { en, uk, pl };
