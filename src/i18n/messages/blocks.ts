import { countOf } from '../plural';

const en = {
  form: {
    newTitle: 'New block',
    title: 'Title',
    titlePlaceholder: 'Food',
    course: 'Course',
    noCourse: 'No course',
    frontLanguage: 'Front language',
    backLanguage: 'Back language',
    noLanguageFound: 'No matching language',
  },
  status: {
    new: 'New',
    today: 'Today',
    late: (days: number) => `${countOf('en', days, { one: 'day', other: 'days' })} late`,
    willReset: 'Stage will reset',
  },
};

const uk: typeof en = {
  form: {
    newTitle: 'Новий блок',
    title: 'Назва',
    titlePlaceholder: 'Їжа',
    course: 'Курс',
    noCourse: 'Без курсу',
    frontLanguage: 'Мова лицьової сторони',
    backLanguage: 'Мова зворотної сторони',
    noLanguageFound: 'Немає такої мови',
  },
  status: {
    new: 'Новий',
    today: 'Сьогодні',
    late: (days: number) =>
      `Запізнення ${countOf('uk', days, { one: 'день', few: 'дні', many: 'днів', other: 'дня' })}`,
    willReset: 'Етап скинеться',
  },
};

const pl: typeof en = {
  form: {
    newTitle: 'Nowy blok',
    title: 'Nazwa',
    titlePlaceholder: 'Jedzenie',
    course: 'Kurs',
    noCourse: 'Bez kursu',
    frontLanguage: 'Język przodu',
    backLanguage: 'Język tyłu',
    noLanguageFound: 'Nie ma takiego języka',
  },
  status: {
    new: 'Nowy',
    today: 'Dziś',
    late: (days: number) =>
      `Spóźnienie ${countOf('pl', days, { one: 'dzień', few: 'dni', many: 'dni', other: 'dnia' })}`,
    willReset: 'Reset etapu',
  },
};

export const blocks = { en, uk, pl };
