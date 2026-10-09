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
      title="Library is empty"
      description="A course is a folder of blocks. A block is a set of cards and notes that goes into the review schedule."
    >
      <Group justify="center">
        <Button variant="light" onClick={onCreateCourse}>
          New course
        </Button>
        <Button onClick={onCreateBlock}>New block</Button>
      </Group>
    </EmptyState>
  );
}
