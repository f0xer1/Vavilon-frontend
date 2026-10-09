const en = {
  reminders: 'Reminders',
  header: {
    round: (round: number) => `round ${round}`,
    exit: 'Exit',
  },
  deletedItem: 'This item was deleted.',
  saveFailed: 'Couldn’t save the answer — try again',
  flip: {
    didntKnow: 'Didn’t know',
    knewIt: 'Knew it',
  },
  note: {
    label: 'Note',
    revealAll: 'Show all',
    showText: 'Tap to show the text',
    swipeHint: 'Swipe right if you know it, left if you don’t.',
    revealWord: 'Show the hidden word',
  },
  swipe: {
    hint: 'Tap the card to flip it. Swipe right if you know it, left if you don’t.',
    flip: 'Flip the card',
    undo: 'Undo',
  },
  write: {
    placeholder: 'Answer',
    dontKnow: 'Don’t know',
    check: 'Check',
    countAsCorrect: 'Count as correct',
    correct: 'Correct',
    incorrect: 'Incorrect',
  },
  result: {
    title: 'Done!',
    remindersDone: 'Reminders done',
    freePractice: 'Free practice — schedule unchanged',
    counted: 'Counted',
    nextReview: (when: string) => `next review: ${when}`,
    mistakes: (count: number) => `Mistakes (${count})`,
    remindTomorrow: 'Remind me tomorrow',
    reminderSet: 'Reminder set for tomorrow',
  },
};

const uk: typeof en = {
  reminders: 'Нагадування',
  header: {
    round: (round: number) => `коло ${round}`,
    exit: 'Вийти',
  },
  deletedItem: 'Цей елемент видалено.',
  saveFailed: 'Не вдалося зберегти відповідь — спробуй ще раз',
  flip: {
    didntKnow: 'Не знаю',
    knewIt: 'Знаю',
  },
  note: {
    label: 'Нотатка',
    revealAll: 'Показати все',
    showText: 'Торкнись, щоб побачити текст',
    swipeHint: 'Свайп вправо — знаю, вліво — не знаю.',
    revealWord: 'Показати сховане слово',
  },
  swipe: {
    hint: 'Торкнись картки, щоб перевернути. Свайп вправо — знаю, вліво — не знаю.',
    flip: 'Перевернути картку',
    undo: 'Скасувати',
  },
  write: {
    placeholder: 'Відповідь',
    dontKnow: 'Не знаю',
    check: 'Перевірити',
    countAsCorrect: 'Зарахувати як правильно',
    correct: 'Правильно',
    incorrect: 'Неправильно',
  },
  result: {
    title: 'Готово!',
    remindersDone: 'Нагадування виконано',
    freePractice: 'Вільна практика — розклад не змінився',
    counted: 'Зараховано',
    nextReview: (when: string) => `наступне повторення ${when}`,
    mistakes: (count: number) => `Помилки (${count})`,
    remindTomorrow: 'Нагадати завтра',
    reminderSet: 'Нагадаю завтра',
  },
};

const pl: typeof en = {
  reminders: 'Przypomnienia',
  header: {
    round: (round: number) => `runda ${round}`,
    exit: 'Wyjdź',
  },
  deletedItem: 'Ten element został usunięty.',
  saveFailed: 'Nie udało się zapisać odpowiedzi — spróbuj ponownie',
  flip: {
    didntKnow: 'Nie wiem',
    knewIt: 'Wiem',
  },
  note: {
    label: 'Notatka',
    revealAll: 'Pokaż wszystko',
    showText: 'Stuknij, aby zobaczyć tekst',
    swipeHint: 'Przesuń w prawo, jeśli wiesz, w lewo — jeśli nie.',
    revealWord: 'Pokaż ukryte słowo',
  },
  swipe: {
    hint: 'Stuknij fiszkę, aby ją odwrócić. Przesuń w prawo, jeśli wiesz, w lewo — jeśli nie.',
    flip: 'Odwróć fiszkę',
    undo: 'Cofnij',
  },
  write: {
    placeholder: 'Odpowiedź',
    dontKnow: 'Nie wiem',
    check: 'Sprawdź',
    countAsCorrect: 'Zalicz jako poprawne',
    correct: 'Dobrze',
    incorrect: 'Źle',
  },
  result: {
    title: 'Gotowe!',
    remindersDone: 'Przypomnienia zrobione',
    freePractice: 'Wolna praktyka — plan bez zmian',
    counted: 'Zaliczone',
    nextReview: (when: string) => `następna powtórka ${when}`,
    mistakes: (count: number) => `Błędy (${count})`,
    remindTomorrow: 'Przypomnij jutro',
    reminderSet: 'Przypomnę jutro',
  },
};

export const session = { en, uk, pl };
