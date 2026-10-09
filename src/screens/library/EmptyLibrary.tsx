import { Button, EmptyState, Group } from '@mantine/core';
import { IconBooks } from '@tabler/icons-react';
import { useMessages } from '../../i18n/context';

interface EmptyLibraryProps {
  onCreateCourse: () => void;
  onCreateBlock: () => void;
}

export function EmptyLibrary({ onCreateCourse, onCreateBlock }: EmptyLibraryProps) {
  const t = useMessages();
  return (
    <EmptyState
      icon={<IconBooks />}
      title={t.library.empty.title}
      description={t.library.empty.description}
    >
      <Group justify="center">
        <Button variant="light" onClick={onCreateCourse}>
          {t.library.empty.newCourse}
        </Button>
        <Button onClick={onCreateBlock}>{t.library.empty.newBlock}</Button>
      </Group>
    </EmptyState>
  );
}
