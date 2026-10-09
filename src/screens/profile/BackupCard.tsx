import { Button, FileButton, Group, Paper, Stack, Text, Title } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconDownload, IconUpload } from '@tabler/icons-react';
import { exportBackup, InvalidBackupError, importBackup } from '../../db/backup';
import { useToday } from '../../db/hooks';
import { pluralize } from '../../lib/plural';
import { shareOrDownload } from './shareFile';

async function importFile(file: File | null) {
  if (!file) return;
  try {
    const { imported, skipped } = await importBackup(JSON.parse(await file.text()));
    const skippedNote = skipped > 0 ? `, ${skipped} skipped (newer ones already exist)` : '';
    notifications.show({ message: `Imported ${pluralize(imported, 'record')}${skippedNote}` });
  } catch (error) {
    const message = error instanceof InvalidBackupError ? error.message : 'Couldn’t read the file';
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
        <Title order={5}>Backup</Title>
        <Text size="sm" c="dimmed">
          All data in a JSON file. Import never deletes anything: newer records are kept.
        </Text>
        <Group grow>
          <Button
            variant="default"
            leftSection={<IconDownload size={18} />}
            onClick={() => void exportFile()}
          >
            Export
          </Button>
          <FileButton onChange={(file) => void importFile(file)} accept="application/json,.json">
            {(props) => (
              <Button variant="default" leftSection={<IconUpload size={18} />} {...props}>
                Import
              </Button>
            )}
          </FileButton>
        </Group>
      </Stack>
    </Paper>
  );
}
