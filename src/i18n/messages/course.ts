const en = {
  actionsMenu: {
    label: 'Actions',
    rename: 'Rename',
    deleteTitle: 'Delete course?',
    deleteMessage: 'Its blocks won’t be deleted — they’ll just have no course.',
  },
  reminder: (when: string) => `Reminder: ${when}`,
  start: 'Start course',
  empty: 'No blocks in this course yet',
  reminderTitle: 'Remind me about this course',
};

const uk: typeof en = {
  actionsMenu: {
    label: 'Дії',
    rename: 'Перейменувати',
    deleteTitle: 'Видалити курс?',
    deleteMessage: 'Блоки курсу не видаляться — вони стануть «без курсу».',
  },
  reminder: (when: string) => `Нагадування: ${when}`,
  start: 'Запустити курс',
  empty: 'У курсі ще немає блоків',
  reminderTitle: 'Нагадати пройти курс',
};

const pl: typeof en = {
  actionsMenu: {
    label: 'Akcje',
    rename: 'Zmień nazwę',
    deleteTitle: 'Usunąć kurs?',
    deleteMessage: 'Bloki kursu nie zostaną usunięte — po prostu nie będą miały kursu.',
  },
  reminder: (when: string) => `Przypomnienie: ${when}`,
  start: 'Zacznij kurs',
  empty: 'W tym kursie nie ma jeszcze bloków',
  reminderTitle: 'Przypomnij o tym kursie',
};

export const course = { en, uk, pl };
