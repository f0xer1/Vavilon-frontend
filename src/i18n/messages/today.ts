const en = {
  title: 'Today',
  continueSession: 'Continue session',
  review: {
    title: 'Review',
    startAll: 'Start all',
  },
  learn: {
    title: 'Learn',
  },
  reminders: {
    title: 'Reminders',
    reviewItems: (count: number) => `Review items (${count})`,
  },
  allDone: {
    emptyTitle: 'Nothing here yet',
    emptyDescription: 'Create a course or a block in the library and add your first cards.',
    goToLibrary: 'Go to library',
    title: 'All done for today',
    nextReview: (when: string, blocks: string) => `Next review: ${when} (${blocks})`,
    nothingScheduled: 'Learn new blocks or do some free practice in the library.',
  },
};

const uk: typeof en = {
  title: 'Сьогодні',
  continueSession: 'Продовжити сесію',
  review: {
    title: 'Повторити',
    startAll: 'Почати все',
  },
  learn: {
    title: 'Вивчити',
  },
  reminders: {
    title: 'Нагадування',
    reviewItems: (count: number) => `Повторити елементи (${count})`,
  },
  allDone: {
    emptyTitle: 'Тут поки порожньо',
    emptyDescription: 'Створи курс або блок у бібліотеці й додай перші картки.',
    goToLibrary: 'До бібліотеки',
    title: 'На сьогодні все',
    nextReview: (when: string, blocks: string) => `Наступне повторення — ${when} (${blocks})`,
    nothingScheduled: 'Можна вчити нові блоки або практикуватись у бібліотеці.',
  },
};

const pl: typeof en = {
  title: 'Dziś',
  continueSession: 'Kontynuuj sesję',
  review: {
    title: 'Powtórki',
    startAll: 'Zacznij wszystko',
  },
  learn: {
    title: 'Do nauki',
  },
  reminders: {
    title: 'Przypomnienia',
    reviewItems: (count: number) => `Powtórz elementy (${count})`,
  },
  allDone: {
    emptyTitle: 'Na razie pusto',
    emptyDescription: 'Utwórz kurs lub blok w bibliotece i dodaj pierwsze fiszki.',
    goToLibrary: 'Do biblioteki',
    title: 'Na dziś wszystko',
    nextReview: (when: string, blocks: string) => `Następna powtórka: ${when} (${blocks})`,
    nothingScheduled: 'Możesz uczyć się nowych bloków albo poćwiczyć w bibliotece.',
  },
};

export const today = { en, uk, pl };
