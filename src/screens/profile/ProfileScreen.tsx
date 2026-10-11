import { Stack } from '@mantine/core';
import { Page } from '../../components/page/Page';
import { useMessages } from '../../i18n/context';
import { BackupCard } from './BackupCard';
import { BooksCard } from './BooksCard';
import { LanguageCard } from './LanguageCard';
import { SettingsCard } from './SettingsCard';
import { SignOutButtons } from './SignOutButtons';
import { SpeechCard } from './SpeechCard';
import { SyncCard } from './SyncCard';

export function ProfileScreen() {
  const t = useMessages();
  return (
    <Page title={t.profile.title}>
      <Stack gap="md">
        <SyncCard />
        <LanguageCard />
        <SpeechCard />
        <BooksCard />
        <SettingsCard />
        <BackupCard />
        <SignOutButtons />
      </Stack>
    </Page>
  );
}
