const en = {
  tabs: {
    today: 'Today',
    library: 'Library',
    progress: 'Progress',
    schedule: 'Schedule',
    profile: 'Profile',
  },
  syncBanner: {
    title: 'Sign in to sync',
    message: 'Your session has ended. Data on this device is safe.',
    signIn: 'Sign in',
  },
  updateBanner: {
    message: 'New version available',
    update: 'Update',
  },
};

const uk: typeof en = {
  tabs: {
    today: 'Сьогодні',
    library: 'Бібліотека',
    progress: 'Прогрес',
    schedule: 'Розклад',
    profile: 'Профіль',
  },
  syncBanner: {
    title: 'Синхронізація зупинена',
    message:
      'Сесія завершилась. Дані на цьому пристрої в безпеці — увійди знову, щоб синхронізувати.',
    signIn: 'Увійти',
  },
  updateBanner: {
    message: 'Є нова версія апки',
    update: 'Оновити',
  },
};

const pl: typeof en = {
  tabs: {
    today: 'Dziś',
    library: 'Biblioteka',
    progress: 'Postępy',
    schedule: 'Plan',
    profile: 'Profil',
  },
  syncBanner: {
    title: 'Zaloguj się, aby synchronizować',
    message: 'Twoja sesja wygasła. Dane na tym urządzeniu są bezpieczne.',
    signIn: 'Zaloguj się',
  },
  updateBanner: {
    message: 'Dostępna jest nowa wersja',
    update: 'Aktualizuj',
  },
};

export const app = { en, uk, pl };
