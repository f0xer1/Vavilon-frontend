import { countOf, pluralForm } from '../plural';

const en = {
  title: 'Progress',
  empty: {
    title: 'Nothing here yet',
    description: 'Finish your first block and your progress shows up here.',
  },
  streak: {
    dayStreak: (count: number) =>
      pluralForm('en', count, { one: 'day streak', other: 'day streak' }),
    best: (count: number) => `best ${count}`,
    freeDays: 'A day with nothing due doesn’t break it.',
    atRisk: 'Reviews are due today. Finish one to keep the streak.',
    reviews: (count: number) => countOf('en', count, { one: 'review', other: 'reviews' }),
    since: (date: string) => `since ${date}`,
  },
  activity: {
    title: 'Activity',
    hint: 'Scroll left for older',
    tapHint: 'Tap a day to see what you did.',
    blocks: (count: number) => countOf('en', count, { one: 'block', other: 'blocks' }),
    noReviews: 'No reviews',
    setBack: (count: number) =>
      `${countOf('en', count, { one: 'block', other: 'blocks' })} back to day 1`,
    less: 'Less',
    more: 'More',
    resetKey: 'reset',
    setBackLabel: (count: number) =>
      pluralForm('en', count, {
        one: 'block sent back to day 1 by a late review',
        other: 'blocks sent back to day 1 by late reviews',
      }),
    onTime: 'reviews on the due day',
  },
  blocks: {
    title: 'Blocks',
    count: (count: number) => countOf('en', count, { one: 'block', other: 'blocks' }),
    masteredOf: (total: number) => `of ${total} mastered`,
    stepNew: 'New',
    stepDays: (days: number) => `${days}d`,
    stepMastered: (days: number) => `${days}d+`,
    caption:
      'Blocks by their current gap between reviews. A review on time moves a block one step right; a late one sends it back to the first step.',
    overTime: 'Mastered over time',
    gained: (count: number) => `+${count} in 4 weeks`,
    now: 'Now',
    noMastered: 'No mastered blocks yet',
    noMasteredHint: (days: number) =>
      `A block is mastered after its ${days}-day review. Keep the schedule and the first ones get there.`,
  },
};

const uk: typeof en = {
  title: 'Прогрес',
  empty: {
    title: 'Поки порожньо',
    description: 'Пройди перший блок, і прогрес з’явиться тут.',
  },
  streak: {
    dayStreak: (count: number) =>
      pluralForm('uk', count, {
        one: 'день поспіль',
        few: 'дні поспіль',
        many: 'днів поспіль',
        other: 'дня поспіль',
      }),
    best: (count: number) => `рекорд ${count}`,
    freeDays: 'День, коли нічого не було на повторення, серію не ламає.',
    atRisk: 'Сьогодні є повторення. Пройди хоча б одне, щоб зберегти серію.',
    reviews: (count: number) =>
      countOf('uk', count, {
        one: 'повторення',
        few: 'повторення',
        many: 'повторень',
        other: 'повторення',
      }),
    since: (date: string) => `з ${date}`,
  },
  activity: {
    title: 'Активність',
    hint: 'Гортай вліво, щоб побачити раніше',
    tapHint: 'Торкнись дня, щоб побачити, що було.',
    blocks: (count: number) =>
      countOf('uk', count, { one: 'блок', few: 'блоки', many: 'блоків', other: 'блоку' }),
    noReviews: 'Без повторень',
    setBack: (count: number) =>
      `${countOf('uk', count, { one: 'блок', few: 'блоки', many: 'блоків', other: 'блоку' })} назад на день 1`,
    less: 'Менше',
    more: 'Більше',
    resetKey: 'скидання',
    setBackLabel: (count: number) =>
      pluralForm('uk', count, {
        one: 'блок повернувся на день 1 через запізнення',
        few: 'блоки повернулись на день 1 через запізнення',
        other: 'блоків повернулись на день 1 через запізнення',
      }),
    onTime: 'повторень у призначений день',
  },
  blocks: {
    title: 'Блоки',
    count: (count: number) =>
      countOf('uk', count, { one: 'блок', few: 'блоки', many: 'блоків', other: 'блоку' }),
    masteredOf: (total: number) => `з ${total} засвоєно`,
    stepNew: 'Нові',
    stepDays: (days: number) => `${days}д`,
    stepMastered: (days: number) => `${days}д+`,
    caption:
      'Блоки за поточним інтервалом між повтореннями. Повторення вчасно переводить блок на крок праворуч, запізнення повертає на перший крок.',
    overTime: 'Засвоєно з часом',
    gained: (count: number) => `+${count} за 4 тижні`,
    now: 'Зараз',
    noMastered: 'Засвоєних блоків ще немає',
    noMasteredHint: (days: number) =>
      `Блок засвоєно після повторення через ${days} днів. Тримайся розкладу, і перші блоки дійдуть туди.`,
  },
};

const pl: typeof en = {
  title: 'Postępy',
  empty: {
    title: 'Na razie pusto',
    description: 'Ukończ pierwszy blok, a postępy pojawią się tutaj.',
  },
  streak: {
    dayStreak: (count: number) =>
      pluralForm('pl', count, {
        one: 'dzień z rzędu',
        few: 'dni z rzędu',
        many: 'dni z rzędu',
        other: 'dnia z rzędu',
      }),
    best: (count: number) => `rekord ${count}`,
    freeDays: 'Dzień bez zaplanowanych powtórek nie przerywa serii.',
    atRisk: 'Na dziś są powtórki. Zrób choć jedną, żeby zachować serię.',
    reviews: (count: number) =>
      countOf('pl', count, {
        one: 'powtórka',
        few: 'powtórki',
        many: 'powtórek',
        other: 'powtórki',
      }),
    since: (date: string) => `od ${date}`,
  },
  activity: {
    title: 'Aktywność',
    hint: 'Przewiń w lewo, aby zobaczyć wcześniej',
    tapHint: 'Dotknij dnia, aby zobaczyć, co było.',
    blocks: (count: number) =>
      countOf('pl', count, { one: 'blok', few: 'bloki', many: 'bloków', other: 'bloku' }),
    noReviews: 'Bez powtórek',
    setBack: (count: number) =>
      `${countOf('pl', count, { one: 'blok', few: 'bloki', many: 'bloków', other: 'bloku' })} z powrotem na dzień 1`,
    less: 'Mniej',
    more: 'Więcej',
    resetKey: 'reset',
    setBackLabel: (count: number) =>
      pluralForm('pl', count, {
        one: 'blok wrócił na dzień 1 przez spóźnienie',
        few: 'bloki wróciły na dzień 1 przez spóźnienie',
        other: 'bloków wróciło na dzień 1 przez spóźnienie',
      }),
    onTime: 'powtórek w wyznaczonym dniu',
  },
  blocks: {
    title: 'Bloki',
    count: (count: number) =>
      countOf('pl', count, { one: 'blok', few: 'bloki', many: 'bloków', other: 'bloku' }),
    masteredOf: (total: number) => `z ${total} opanowano`,
    stepNew: 'Nowe',
    stepDays: (days: number) => `${days}d`,
    stepMastered: (days: number) => `${days}d+`,
    caption:
      'Bloki według obecnego odstępu między powtórkami. Powtórka na czas przesuwa blok o krok w prawo, spóźniona cofa go na pierwszy krok.',
    overTime: 'Opanowane w czasie',
    gained: (count: number) => `+${count} w 4 tygodnie`,
    now: 'Teraz',
    noMastered: 'Nie ma jeszcze opanowanych bloków',
    noMasteredHint: (days: number) =>
      `Blok jest opanowany po powtórce po ${days} dniach. Trzymaj się planu, a pierwsze bloki tam dotrą.`,
  },
};

export const progress = { en, uk, pl };
