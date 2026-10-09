import { countOf } from '../plural';

const ukCards = { one: 'картку', few: 'картки', many: 'карток', other: 'картки' };
const plCards = { one: 'fiszkę', few: 'fiszki', many: 'fiszek', other: 'fiszki' };

const en = {
  title: 'Import list',
  hint: (front: string, back: string) =>
    `One line per card: “${front} — ${back}”. Separator: dash, tab, “;” or comma (CSV).`,
  placeholder: 'pies — dog\nkot — cat\nchleb — bread',
  chooseFile: 'Choose file',
  addCards: (count: number) => `Add ${countOf('en', count, { one: 'card', other: 'cards' })}`,
  addedCards: (count: number) => `Added ${countOf('en', count, { one: 'card', other: 'cards' })}`,
  skippedLines: (count: number) =>
    `${countOf('en', count, { one: 'line', other: 'lines' })} skipped`,
  moreRows: (count: number) => `…and ${count} more`,
};

const uk: typeof en = {
  title: 'Імпорт списку',
  hint: (front: string, back: string) =>
    `Один рядок — одна картка: «${front.toLocaleLowerCase('uk')} — ${back.toLocaleLowerCase('uk')}». Розділювач: тире, табуляція, «;» або кома (CSV).`,
  placeholder: 'pies — пес\nkot — кіт\nchleb — хліб',
  chooseFile: 'Вибрати файл',
  addCards: (count: number) => `Додати ${countOf('uk', count, ukCards)}`,
  addedCards: (count: number) => `Додано ${countOf('uk', count, ukCards)}`,
  skippedLines: (count: number) =>
    `Не розпізнано ${countOf('uk', count, { one: 'рядок', few: 'рядки', many: 'рядків', other: 'рядка' })}`,
  moreRows: (count: number) => `…і ще ${count}`,
};

const pl: typeof en = {
  title: 'Import listy',
  hint: (front: string, back: string) =>
    `Jeden wiersz — jedna fiszka: „${front.toLocaleLowerCase('pl')} — ${back.toLocaleLowerCase('pl')}”. Separator: myślnik, tabulator, „;” lub przecinek (CSV).`,
  placeholder: 'dog — pies\ncat — kot\nbread — chleb',
  chooseFile: 'Wybierz plik',
  addCards: (count: number) => `Dodaj ${countOf('pl', count, plCards)}`,
  addedCards: (count: number) => `Dodano ${countOf('pl', count, plCards)}`,
  skippedLines: (count: number) =>
    `Pominięto ${countOf('pl', count, { one: 'wiersz', few: 'wiersze', many: 'wierszy', other: 'wiersza' })}`,
  moreRows: (count: number) => `…i jeszcze ${count}`,
};

export const importList = { en, uk, pl };
