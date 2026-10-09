import { Button, FileButton, Group, Paper, Stack, Text, Title } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconDownload, IconUpload } from '@tabler/icons-react';
import { exportBackup, InvalidBackupError, importBackup } from '../../db/backup';
import { useToday } from '../../db/hooks';
import { useMessages } from '../../i18n/context';
import type { Messages } from '../../i18n/messages';
import { shareOrDownload } from './shareFile';

async function importFile(t: Messages, file: File | null) {
  if (!file) return;
  try {
    const { imported, skipped } = await importBackup(JSON.parse(await file.text()));
    notifications.show({ message: t.profile.backup.imported(imported, skipped) });
  } catch (error) {
    const message =
      error instanceof InvalidBackupError
        ? t.profile.backup.invalidFile
        : t.profile.backup.unreadableFile;
    notifications.show({ color: 'red', message });
  }
}

export function BackupCard() {
  const t = useMessages();
  const today = useToday();

  const exportFile = async () => {
    const json = JSON.stringify(await exportBackup());
    await shareOrDownload(new File([json], `vavilon-${today}.json`, { type: 'application/json' }));
  };

  return (
    <Paper withBorder p="md">
      <Stack gap="xs">
        <Title order={5}>{t.profile.backup.title}</Title>
        <Text size="sm" c="dimmed">
          {t.profile.backup.description}
        </Text>
        <Group grow>
          <Button
            variant="default"
            leftSection={<IconDownload size={18} />}
            onClick={() => void exportFile()}
          >
            {t.profile.backup.export}
          </Button>
          <FileButton onChange={(file) => void importFile(t, file)} accept="application/json,.json">
            {(props) => (
              <Button variant="default" leftSection={<IconUpload size={18} />} {...props}>
                {t.profile.backup.import}
              </Button>
            )}
          </FileButton>
        </Group>
      </Stack>
    </Paper>
  );
}
