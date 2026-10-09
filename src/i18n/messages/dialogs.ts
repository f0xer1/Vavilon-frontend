const en = {
  progressReset: {
    title: 'Reset block progress?',
    message: (blockTitle: string) =>
      `“${blockTitle}” is already on the review schedule. A new item sends it back to the start, so you will have to learn it again. New material usually fits better in a new block.`,
    confirm: 'Add and reset',
  },
  date: {
    tomorrow: 'Tomorrow',
    inThreeDays: 'In 3 days',
    inAWeek: 'In a week',
    inTwoWeeks: 'In 2 weeks',
    label: 'Date',
    clear: 'Clear',
  },
};

const uk: typeof en = {
  progressReset: {
    title: 'Скинути прогрес блоку?',
    message: (blockTitle: string) =>
      `Блок «${blockTitle}» уже в розкладі повторень. Новий елемент поверне його на початок — блок треба буде вивчити знову. Новий матеріал зазвичай краще додавати в новий блок.`,
    confirm: 'Додати і скинути',
  },
  date: {
    tomorrow: 'Завтра',
    inThreeDays: 'Через 3 дні',
    inAWeek: 'Через тиждень',
    inTwoWeeks: 'Через 2 тижні',
    label: 'Дата',
    clear: 'Прибрати',
  },
};

const pl: typeof en = {
  progressReset: {
    title: 'Zresetować postęp bloku?',
    message: (blockTitle: string) =>
      `„${blockTitle}” jest już w planie powtórek. Nowy element cofnie go na początek i trzeba będzie nauczyć się go od nowa. Nowy materiał lepiej dodać do nowego bloku.`,
    confirm: 'Dodaj i zresetuj',
  },
  date: {
    tomorrow: 'Jutro',
    inThreeDays: 'Za 3 dni',
    inAWeek: 'Za tydzień',
    inTwoWeeks: 'Za 2 tygodnie',
    label: 'Data',
    clear: 'Usuń',
  },
};

export const dialogs = { en, uk, pl };
