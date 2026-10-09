import { countOf } from '../plural';

const en = {
  actions: {
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    done: 'Done',
    add: 'Add',
    create: 'Create',
    edit: 'Edit',
    yes: 'Yes',
    next: 'Next',
    start: 'Start',
    back: 'Back',
    remindMe: 'Remind me',
    removeReminder: 'Remove reminder',
    reschedule: 'Reschedule',
    readAloud: 'Read aloud',
  },
  kinds: {
    course: 'Course',
    block: 'Block',
    card: 'Card',
    note: 'Note',
  },
  sides: {
    front: 'Front',
    back: 'Back',
  },
  stage: (stage: number) => `Stage ${stage}`,
  counts: {
    items: (count: number) => countOf('en', count, { one: 'item', other: 'items' }),
    blocks: (count: number) => countOf('en', count, { one: 'block', other: 'blocks' }),
    cards: (count: number) => countOf('en', count, { one: 'card', other: 'cards' }),
    days: (count: number) => countOf('en', count, { one: 'day', other: 'days' }),
  },
};

const uk: typeof en = {
  actions: {
    save: 'Зберегти',
    cancel: 'Скасувати',
    delete: 'Видалити',
    done: 'Готово',
    add: 'Додати',
    create: 'Створити',
    edit: 'Редагувати',
    yes: 'Так',
    next: 'Далі',
    start: 'Почати',
    back: 'Назад',
    remindMe: 'Нагадати',
    removeReminder: 'Прибрати нагадування',
    reschedule: 'Перенести',
    readAloud: 'Озвучити',
  },
  kinds: {
    course: 'Курс',
    block: 'Блок',
    card: 'Картка',
    note: 'Нотатка',
  },
  sides: {
    front: 'Лицьова',
    back: 'Зворотна',
  },
  stage: (stage: number) => `Етап ${stage}`,
  counts: {
    items: (count: number) =>
      countOf('uk', count, {
        one: 'елемент',
        few: 'елементи',
        many: 'елементів',
        other: 'елемента',
      }),
    blocks: (count: number) =>
      countOf('uk', count, { one: 'блок', few: 'блоки', many: 'блоків', other: 'блоку' }),
    cards: (count: number) =>
      countOf('uk', count, { one: 'картка', few: 'картки', many: 'карток', other: 'картки' }),
    days: (count: number) =>
      countOf('uk', count, { one: 'день', few: 'дні', many: 'днів', other: 'дня' }),
  },
};

const pl: typeof en = {
  actions: {
    save: 'Zapisz',
    cancel: 'Anuluj',
    delete: 'Usuń',
    done: 'Gotowe',
    add: 'Dodaj',
    create: 'Utwórz',
    edit: 'Edytuj',
    yes: 'Tak',
    next: 'Dalej',
    start: 'Zacznij',
    back: 'Wstecz',
    remindMe: 'Przypomnij',
    removeReminder: 'Usuń przypomnienie',
    reschedule: 'Przełóż',
    readAloud: 'Odczytaj',
  },
  kinds: {
    course: 'Kurs',
    block: 'Blok',
    card: 'Fiszka',
    note: 'Notatka',
  },
  sides: {
    front: 'Przód',
    back: 'Tył',
  },
  stage: (stage: number) => `Etap ${stage}`,
  counts: {
    items: (count: number) =>
      countOf('pl', count, {
        one: 'element',
        few: 'elementy',
        many: 'elementów',
        other: 'elementu',
      }),
    blocks: (count: number) =>
      countOf('pl', count, { one: 'blok', few: 'bloki', many: 'bloków', other: 'bloku' }),
    cards: (count: number) =>
      countOf('pl', count, { one: 'fiszka', few: 'fiszki', many: 'fiszek', other: 'fiszki' }),
    days: (count: number) =>
      countOf('pl', count, { one: 'dzień', few: 'dni', many: 'dni', other: 'dnia' }),
  },
};

export const common = { en, uk, pl };
