const en = {
  allReviewsTitle: 'All reviews for today',
  courseHint: 'Blocks go one by one. Only blocks due today count toward the schedule.',
  remindersTitle: 'Reminders',
  modes: {
    flip: 'Cards',
    write: 'Write',
  },
  mixedDirection: 'Mixed',
  replaceSession: {
    title: 'Start a new session?',
    message: 'The unfinished session will be lost. Completed blocks stay counted.',
    confirm: 'Start new',
  },
};

const uk: typeof en = {
  allReviewsTitle: 'Усі повторення на сьогодні',
  courseHint: 'Блоки йдуть по черзі. У розклад зараховуються лише ті, що на повторенні сьогодні.',
  remindersTitle: 'Нагадування',
  modes: {
    flip: 'Картки',
    write: 'Письмо',
  },
  mixedDirection: 'Змішано',
  replaceSession: {
    title: 'Почати нову сесію?',
    message: 'Незавершену сесію буде втрачено (зараховані блоки лишаться зарахованими).',
    confirm: 'Почати нову',
  },
};

const pl: typeof en = {
  allReviewsTitle: 'Wszystkie powtórki na dziś',
  courseHint: 'Bloki idą po kolei. Do planu liczą się tylko bloki, które mają dziś powtórkę.',
  remindersTitle: 'Przypomnienia',
  modes: {
    flip: 'Fiszki',
    write: 'Pisanie',
  },
  mixedDirection: 'Mieszane',
  replaceSession: {
    title: 'Zacząć nową sesję?',
    message: 'Niedokończona sesja przepadnie. Zaliczone bloki pozostaną zaliczone.',
    confirm: 'Zacznij nową',
  },
};

export const startSession = { en, uk, pl };
