import type { ScheduleGroupKey } from '../../lib/overview';

const en = {
  title: 'Schedule',
  empty: {
    title: 'Schedule is empty',
    description: 'Blocks show up here once you add items to them.',
  },
  rescheduleTitle: (blockTitle: string) => `Reschedule “${blockTitle}”`,
  weekLoad: 'Blocks due this week',
  todayShort: 'Today',
  groups: {
    overdue: 'Overdue',
    today: 'Due today',
    tomorrow: 'Tomorrow',
    week: 'Next 7 days',
    later: 'Later',
    new: 'New',
  } satisfies Record<ScheduleGroupKey, string>,
};

const uk: typeof en = {
  title: 'Розклад',
  empty: {
    title: 'Розклад порожній',
    description: 'Блоки з’являться тут після того, як ти додаси в них елементи.',
  },
  rescheduleTitle: (blockTitle: string) => `Перенести «${blockTitle}»`,
  weekLoad: 'Навантаження на тиждень (блоків)',
  todayShort: 'сьог.',
  groups: {
    overdue: 'Прострочено',
    today: 'На сьогодні',
    tomorrow: 'Завтра',
    week: 'Наступні 7 днів',
    later: 'Пізніше',
    new: 'Нові',
  },
};

const pl: typeof en = {
  title: 'Plan',
  empty: {
    title: 'Plan jest pusty',
    description: 'Bloki pojawią się tu, gdy dodasz do nich elementy.',
  },
  rescheduleTitle: (blockTitle: string) => `Przełóż „${blockTitle}”`,
  weekLoad: 'Bloki do powtórki w tym tygodniu',
  todayShort: 'dziś',
  groups: {
    overdue: 'Zaległe',
    today: 'Na dziś',
    tomorrow: 'Jutro',
    week: 'Następne 7 dni',
    later: 'Później',
    new: 'Nowe',
  },
};

export const schedule = { en, uk, pl };
