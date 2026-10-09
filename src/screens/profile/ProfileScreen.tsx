import { Stack } from '@mantine/core';
import { Page } from '../../components/page/Page';
import { BackupCard } from './BackupCard';
import { SettingsCard } from './SettingsCard';
import { SignOutButtons } from './SignOutButtons';
import { SyncCard } from './SyncCard';

export function ProfileScreen() {
  return (
    <Page title="Профіль">
      <Stack gap="md">
        <SyncCard />
        <SettingsCard />
        <BackupCard />
        <SignOutButtons />
      </Stack>
    </Page>
  );
}
