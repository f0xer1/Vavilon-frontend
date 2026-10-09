import { Button, FileButton, Group, Paper, Stack, Text, Title } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconDownload, IconUpload } from '@tabler/icons-react';
import { exportBackup, InvalidBackupError, importBackup } from '../../db/backup';
import { useToday } from '../../db/hooks';
import { shareOrDownload } from './shareFile';

async function importFile(file: File | null) {
  if (!file) return;
  try {
    const { imported, skipped } = await importBackup(JSON.parse(await file.text()));
    const skippedNote = skipped > 0 ? `, пропущено (новіші вже є): ${skipped}` : '';
    notifications.show({ message: `Імпортовано записів: ${imported}${skippedNote}` });
  } catch (error) {
    const message =
      error instanceof InvalidBackupError ? error.message : 'Не вдалося прочитати файл';
    notifications.show({ color: 'red', message });
  }
}

export function BackupCard() {
  const today = useToday();

  const exportFile = async () => {
    const json = JSON.stringify(await exportBackup());
    await shareOrDownload(new File([json], `vavilon-${today}.json`, { type: 'application/json' }));
  };

  return (
    <Paper withBorder p="md">
      <Stack gap="xs">
        <Title order={5}>Резервна копія</Title>
        <Text size="sm" c="dimmed">
          Усі дані у файлі JSON. Імпорт нічого не стирає: новіші записи лишаються.
        </Text>
        <Group grow>
          <Button
            variant="default"
            leftSection={<IconDownload size={18} />}
            onClick={() => void exportFile()}
          >
            Експорт
          </Button>
          <FileButton onChange={(file) => void importFile(file)} accept="application/json,.json">
            {(props) => (
              <Button variant="default" leftSection={<IconUpload size={18} />} {...props}>
                Імпорт
              </Button>
            )}
          </FileButton>
        </Group>
      </Stack>
    </Paper>
  );
}
