import { countOf } from '../plural';

const en = {
  addButtons: {
    card: '+ Card',
    note: '+ Note',
    list: '+ List',
  },
  startButton: {
    learn: 'Learn',
    practice: 'Practice',
    review: 'Review',
    freePracticeHint: (when: string) =>
      `Next review: ${when}. This is free practice — the schedule won’t change.`,
    overdueHint:
      'The block is overdue beyond its grace period — after this session it restarts from stage 1.',
  },
  summary: {
    notLearned: 'Not learned yet',
    stage: (stage: number, intervalDays: number) =>
      `Stage ${stage} · every ${countOf('en', intervalDays, { one: 'day', other: 'days' })}`,
    lastCompleted: (when: string, percent: number) =>
      `Last completed ${when}: ${percent}% on the first try`,
  },
  actionsMenu: {
    label: 'Actions',
    reschedule: 'Reschedule',
    resetProgress: 'Reset progress',
    resetTitle: 'Reset progress?',
    resetMessage: 'The block becomes new and has to be learned again.',
    resetConfirm: 'Reset',
    deleteTitle: 'Delete block?',
    deleteMessage: (title: string) => `“${title}” and all its items will be deleted.`,
  },
  itemList: {
    emptyTitle: 'Block is empty',
    emptyDescription: 'Add cards, notes or paste a ready-made word list.',
  },
  rescheduleTitle: 'Reschedule review',
};

const uk: typeof en = {
  addButtons: {
    card: '+ Картка',
    note: '+ Нотатка',
    list: '+ Список',
  },
  startButton: {
    learn: 'Вивчити',
    practice: 'Практика',
    review: 'Повторити',
    freePracticeHint: (when: string) =>
      `Повторення ${when}. Зараз це вільна практика — розклад не зміниться.`,
    overdueHint:
      'Блок прострочено більше, ніж дозволяє запас, — після проходження він почне з першого етапу.',
  },
  summary: {
    notLearned: 'Ще не вивчений',
    stage: (stage: number, intervalDays: number) =>
      `Етап ${stage} · інтервал ${countOf('uk', intervalDays, {
        one: 'день',
        few: 'дні',
        many: 'днів',
        other: 'дня',
      })}`,
    lastCompleted: (when: string, percent: number) =>
      `Останнє проходження ${when}: ${percent}% з першої спроби`,
  },
  actionsMenu: {
    label: 'Дії',
    reschedule: 'Перенести повторення',
    resetProgress: 'Скинути прогрес',
    resetTitle: 'Скинути прогрес?',
    resetMessage: 'Блок стане новим — його треба буде вивчити знову.',
    resetConfirm: 'Скинути',
    deleteTitle: 'Видалити блок?',
    deleteMessage: (title: string) => `Блок «${title}» і всі його елементи буде видалено.`,
  },
  itemList: {
    emptyTitle: 'Блок порожній',
    emptyDescription: 'Додай картки, нотатки або встав готовий список слів.',
  },
  rescheduleTitle: 'Перенести повторення',
};

const pl: typeof en = {
  addButtons: {
    card: '+ Fiszka',
    note: '+ Notatka',
    list: '+ Lista',
  },
  startButton: {
    learn: 'Ucz się',
    practice: 'Poćwicz',
    review: 'Powtórz',
    freePracticeHint: (when: string) =>
      `Następna powtórka: ${when}. To wolna praktyka — plan się nie zmieni.`,
    overdueHint: 'Blok jest zaległy dłużej, niż pozwala zapas — po tej sesji zacznie od etapu 1.',
  },
  summary: {
    notLearned: 'Jeszcze do nauki',
    stage: (stage: number, intervalDays: number) =>
      `Etap ${stage} · co ${countOf('pl', intervalDays, {
        one: 'dzień',
        few: 'dni',
        many: 'dni',
        other: 'dnia',
      })}`,
    lastCompleted: (when: string, percent: number) =>
      `Ostatnie podejście ${when}: ${percent}% za pierwszym razem`,
  },
  actionsMenu: {
    label: 'Akcje',
    reschedule: 'Przełóż powtórkę',
    resetProgress: 'Zresetuj postęp',
    resetTitle: 'Zresetować postęp?',
    resetMessage: 'Blok stanie się nowy i trzeba będzie nauczyć się go od nowa.',
    resetConfirm: 'Zresetuj',
    deleteTitle: 'Usunąć blok?',
    deleteMessage: (title: string) => `Blok „${title}” i wszystkie jego elementy zostaną usunięte.`,
  },
  itemList: {
    emptyTitle: 'Blok jest pusty',
    emptyDescription: 'Dodaj fiszki, notatki albo wklej gotową listę słówek.',
  },
  rescheduleTitle: 'Przełóż powtórkę',
};

export const block = { en, uk, pl };
