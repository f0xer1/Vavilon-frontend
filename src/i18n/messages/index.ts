import { createFormatters } from '../format';
import { UI_LANGUAGES, type UiLanguage } from '../languages';
import { app } from './app';
import { block } from './block';
import { blocks } from './blocks';
import { common } from './common';
import { course } from './course';
import { courses } from './courses';
import { dialogs } from './dialogs';
import { importList } from './importList';
import { itemEditor } from './itemEditor';
import { library } from './library';
import { login } from './login';
import { profile } from './profile';
import { progress } from './progress';
import { reading } from './reading';
import { schedule } from './schedule';
import { session } from './session';
import { startSession } from './startSession';
import { today } from './today';

function messagesFor(language: UiLanguage) {
  return {
    format: createFormatters(language),
    common: common[language],
    app: app[language],
    login: login[language],
    blocks: blocks[language],
    courses: courses[language],
    dialogs: dialogs[language],
    startSession: startSession[language],
    today: today[language],
    library: library[language],
    course: course[language],
    block: block[language],
    itemEditor: itemEditor[language],
    importList: importList[language],
    session: session[language],
    schedule: schedule[language],
    profile: profile[language],
    progress: progress[language],
    reading: reading[language],
  };
}

export type Messages = ReturnType<typeof messagesFor>;

export const MESSAGES = Object.fromEntries(
  UI_LANGUAGES.map((language) => [language, messagesFor(language)]),
) as Record<UiLanguage, Messages>;
