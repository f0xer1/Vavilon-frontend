import { Button, EmptyState, Group } from '@mantine/core';
import { IconBooks } from '@tabler/icons-react';

interface EmptyLibraryProps {
  onCreateCourse: () => void;
  onCreateBlock: () => void;
}

export function EmptyLibrary({ onCreateCourse, onCreateBlock }: EmptyLibraryProps) {
  return (
    <EmptyState
      icon={<IconBooks />}
      title="Бібліотека порожня"
      description="Курс — це папка з блоками. Блок — набір карток і нотаток, який потрапляє в розклад повторень."
    >
      <Group justify="center">
        <Button variant="light" onClick={onCreateCourse}>
          Новий курс
        </Button>
        <Button onClick={onCreateBlock}>Новий блок</Button>
      </Group>
    </EmptyState>
  );
}
