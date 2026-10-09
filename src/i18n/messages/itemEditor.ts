const en = {
  newTitle: { card: 'New card', note: 'New note' },
  form: {
    blockLine: (blockTitle: string, addedCount: number) =>
      `Block “${blockTitle}”${addedCount > 0 ? ` · ${addedCount} added` : ''}`,
    added: { card: 'Card added', note: 'Note added' },
  },
  card: {
    answersHint: 'Several answers — separate with a comma, “;” or “/”',
  },
  note: {
    title: 'Title',
    titlePlaceholder: 'For example: Conjugation of “być”',
    bold: 'Bold',
    hide: 'Hide',
    text: 'Text',
    preview: 'Preview',
    emptyPreview: '_Empty_',
    bodyHint: 'Select a word and tap “Hide” — it will be hidden during review.',
  },
  delete: {
    title: 'Delete item?',
    message: 'The item will be removed from the block. Block progress won’t change.',
  },
  reminder: {
    badge: (when: string) => `Reminder: ${when}`,
    dialogTitle: 'Remind me about this item',
  },
};

const uk: typeof en = {
  newTitle: { card: 'Нова картка', note: 'Нова нотатка' },
  form: {
    blockLine: (blockTitle: string, addedCount: number) =>
      `Блок «${blockTitle}»${addedCount > 0 ? ` · додано: ${addedCount}` : ''}`,
    added: { card: 'Картку додано', note: 'Нотатку додано' },
  },
  card: {
    answersHint: 'Кілька варіантів — через кому, «;» або «/»',
  },
  note: {
    title: 'Заголовок',
    titlePlaceholder: 'Наприклад: Відмінювання «być»',
    bold: 'Жирний',
    hide: 'Сховати',
    text: 'Текст',
    preview: 'Перегляд',
    emptyPreview: '_Порожньо_',
    bodyHint: 'Виділи слово й натисни «Сховати» — під час повторення воно буде прихованим.',
  },
  delete: {
    title: 'Видалити?',
    message: 'Елемент буде видалено з блоку. Прогрес блоку не зміниться.',
  },
  reminder: {
    badge: (when: string) => `Нагадування: ${when}`,
    dialogTitle: 'Нагадати про елемент',
  },
};

const pl: typeof en = {
  newTitle: { card: 'Nowa fiszka', note: 'Nowa notatka' },
  form: {
    blockLine: (blockTitle: string, addedCount: number) =>
      `Blok „${blockTitle}”${addedCount > 0 ? ` · dodano: ${addedCount}` : ''}`,
    added: { card: 'Dodano fiszkę', note: 'Dodano notatkę' },
  },
  card: {
    answersHint: 'Kilka odpowiedzi — oddziel przecinkiem, „;” lub „/”',
  },
  note: {
    title: 'Tytuł',
    titlePlaceholder: 'Na przykład: Odmiana „być”',
    bold: 'Pogrubienie',
    hide: 'Ukryj',
    text: 'Tekst',
    preview: 'Podgląd',
    emptyPreview: '_Pusto_',
    bodyHint: 'Zaznacz słowo i stuknij „Ukryj” — podczas powtórki będzie ukryte.',
  },
  delete: {
    title: 'Usunąć element?',
    message: 'Element zostanie usunięty z bloku. Postęp bloku się nie zmieni.',
  },
  reminder: {
    badge: (when: string) => `Przypomnienie: ${when}`,
    dialogTitle: 'Przypomnij o tym elemencie',
  },
};

export const itemEditor = { en, uk, pl };
