import { Text } from '@mantine/core';
import { modals } from '@mantine/modals';
import type { ReactNode } from 'react';

interface ConfirmOptions {
  title: string;
  message: ReactNode;
  confirmLabel: string;
  danger?: boolean;
}

export function confirm({
  title,
  message,
  confirmLabel,
  danger,
}: ConfirmOptions): Promise<boolean> {
  return new Promise((resolve) => {
    modals.openConfirmModal({
      title,
      centered: true,
      children: <Text size="sm">{message}</Text>,
      labels: { confirm: confirmLabel, cancel: 'Cancel' },
      confirmProps: danger ? { color: 'red' } : undefined,
      onConfirm: () => resolve(true),
      onCancel: () => resolve(false),
      onClose: () => resolve(false),
    });
  });
}

export function confirmProgressReset(blockTitle: string): Promise<boolean> {
  return confirm({
    title: 'Reset block progress?',
    message: `“${blockTitle}” is already on the review schedule. A new item sends it back to the start, so you will have to learn it again. New material usually fits better in a new block.`,
    confirmLabel: 'Add and reset',
  });
}
