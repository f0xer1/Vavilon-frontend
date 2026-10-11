import type { SyncStatus } from '../../db/meta';
import { countOf } from '../plural';

const en = {
  title: 'Profile',
  language: 'Language',
  books: {
    title: 'Books',
    translateTo: 'Translate words into',
    description:
      'For every book. With the language of the book, words are explained in simple words of that language.',
  },
  speech: {
    title: 'Pronunciation',
    speakAnswers: 'Read answers aloud',
    speakAnswersDescription:
      'In the language you’re learning — when you flip a card or check a written answer',
  },
  sync: {
    statuses: {
      idle: 'Synced',
      syncing: 'Syncing…',
      offline: 'Offline',
      error: 'Error',
      unauthorized: 'Sign-in needed',
    } satisfies Record<SyncStatus, string>,
    lastSync: (when: string) => `Last sync: ${when}`,
    neverSynced: 'Not synced yet',
    syncNow: 'Sync now',
  },
  settings: {
    title: 'Reviews',
    saved: 'Settings saved',
    intervals: 'Intervals between reviews, days',
    intervalsError: 'Whole numbers in ascending order, e.g. 1, 3, 7, 14',
    multiplier: 'After the last interval, multiply by',
    grace: 'Grace period, % of interval',
    graceDescription: 'If later than that, the block restarts from stage 1. 0 means strict.',
    dayStart: 'New day starts at (hour)',
  },
  backup: {
    title: 'Backup',
    description: 'All data in a JSON file. Import never deletes anything: newer records are kept.',
    export: 'Export',
    import: 'Import',
    imported: (imported: number, skipped: number) =>
      `Imported ${countOf('en', imported, { one: 'record', other: 'records' })}${
        skipped > 0 ? `, ${skipped} skipped (newer ones already exist)` : ''
      }`,
    invalidFile: 'This is not a Vavilon backup file',
    unreadableFile: 'Couldn’t read the file',
  },
  signOut: {
    signOut: 'Sign out',
    everywhere: 'Sign out everywhere',
    confirmTitle: 'Sign out?',
    confirmEverywhereTitle: 'Sign out everywhere?',
    pendingChanges: (count: number) =>
      `${countOf('en', count, { one: 'unsynced change', other: 'unsynced changes' })} will be lost. Data on this device will be deleted.`,
    deviceDataDeleted: 'Data on this device will be deleted. It stays on the server.',
    serverUnreachable: 'Can’t reach the server — try again later',
  },
};

const uk: typeof en = {
  title: 'Профіль',
  language: 'Мова',
  books: {
    title: 'Книжки',
    translateTo: 'Перекладати слова на',
    description:
      'Для всіх книжок. Якщо вибрати мову книжки, слова пояснюються простими словами цієї мови.',
  },
  speech: {
    title: 'Вимова',
    speakAnswers: 'Озвучувати відповідь',
    speakAnswersDescription: 'Мовою, яку вчиш, — коли перевертаєш картку або перевіряєш написане',
  },
  sync: {
    statuses: {
      idle: 'Синхронізовано',
      syncing: 'Синхронізація…',
      offline: 'Офлайн',
      error: 'Помилка',
      unauthorized: 'Потрібен вхід',
    },
    lastSync: (when: string) => `Остання синхронізація: ${when}`,
    neverSynced: 'Ще не синхронізовано',
    syncNow: 'Синхронізувати',
  },
  settings: {
    title: 'Повторення',
    saved: 'Налаштування збережено',
    intervals: 'Інтервали між повтореннями, днів',
    intervalsError: 'Цілі числа за зростанням, наприклад 1, 3, 7, 14',
    multiplier: 'Після останнього інтервалу множити на',
    grace: 'Запас на запізнення, % інтервалу',
    graceDescription: 'Якщо запізнення більше — блок почне з першого етапу. 0 — суворо.',
    dayStart: 'Новий день починається о (год)',
  },
  backup: {
    title: 'Резервна копія',
    description: 'Усі дані у файлі JSON. Імпорт нічого не стирає: новіші записи лишаються.',
    export: 'Експорт',
    import: 'Імпорт',
    imported: (imported: number, skipped: number) =>
      `Імпортовано записів: ${imported}${skipped > 0 ? `, пропущено (новіші вже є): ${skipped}` : ''}`,
    invalidFile: 'Це не файл резервної копії Vavilon',
    unreadableFile: 'Не вдалося прочитати файл',
  },
  signOut: {
    signOut: 'Вийти',
    everywhere: 'Вийти всюди',
    confirmTitle: 'Вийти?',
    confirmEverywhereTitle: 'Вийти на всіх пристроях?',
    pendingChanges: (count: number) =>
      `Є несинхронізовані зміни (${count}) — вони пропадуть. Дані з цього пристрою буде видалено.`,
    deviceDataDeleted: 'Дані з цього пристрою буде видалено. На сервері вони лишаються.',
    serverUnreachable: 'Немає зв’язку з сервером — спробуй пізніше',
  },
};

const pl: typeof en = {
  title: 'Profil',
  language: 'Język',
  books: {
    title: 'Książki',
    translateTo: 'Tłumacz słowa na',
    description:
      'Dla wszystkich książek. Jeśli wybierzesz język książki, słowa są objaśniane prostymi słowami tego języka.',
  },
  speech: {
    title: 'Wymowa',
    speakAnswers: 'Czytaj odpowiedź na głos',
    speakAnswersDescription:
      'W języku, którego się uczysz — po odwróceniu fiszki lub sprawdzeniu wpisanej odpowiedzi',
  },
  sync: {
    statuses: {
      idle: 'Zsynchronizowano',
      syncing: 'Synchronizacja…',
      offline: 'Offline',
      error: 'Błąd',
      unauthorized: 'Wymagane logowanie',
    },
    lastSync: (when: string) => `Ostatnia synchronizacja: ${when}`,
    neverSynced: 'Jeszcze nie zsynchronizowano',
    syncNow: 'Synchronizuj',
  },
  settings: {
    title: 'Powtórki',
    saved: 'Ustawienia zapisane',
    intervals: 'Odstępy między powtórkami, dni',
    intervalsError: 'Liczby całkowite rosnąco, np. 1, 3, 7, 14',
    multiplier: 'Po ostatnim odstępie mnóż przez',
    grace: 'Zapas na spóźnienie, % odstępu',
    graceDescription: 'Przy większym spóźnieniu blok zacznie od etapu 1. 0 — bez zapasu.',
    dayStart: 'Nowy dzień zaczyna się o (godz.)',
  },
  backup: {
    title: 'Kopia zapasowa',
    description: 'Wszystkie dane w pliku JSON. Import niczego nie usuwa: nowsze rekordy zostają.',
    export: 'Eksport',
    import: 'Import',
    imported: (imported: number, skipped: number) =>
      `Zaimportowano ${countOf('pl', imported, {
        one: 'rekord',
        few: 'rekordy',
        many: 'rekordów',
        other: 'rekordu',
      })}${skipped > 0 ? `, pominięto ${skipped} (nowsze już są)` : ''}`,
    invalidFile: 'To nie jest plik kopii zapasowej Vavilon',
    unreadableFile: 'Nie udało się odczytać pliku',
  },
  signOut: {
    signOut: 'Wyloguj się',
    everywhere: 'Wyloguj wszędzie',
    confirmTitle: 'Wylogować się?',
    confirmEverywhereTitle: 'Wylogować się wszędzie?',
    pendingChanges: (count: number) =>
      `Niezsynchronizowane zmiany (${count}) przepadną. Dane z tego urządzenia zostaną usunięte.`,
    deviceDataDeleted: 'Dane z tego urządzenia zostaną usunięte. Na serwerze zostają.',
    serverUnreachable: 'Brak połączenia z serwerem — spróbuj później',
  },
};

export const profile = { en, uk, pl };
