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
      labels: { confirm: confirmLabel, cancel: 'Скасувати' },
      confirmProps: danger ? { color: 'red' } : undefined,
      onConfirm: () => resolve(true),
      onCancel: () => resolve(false),
      onClose: () => resolve(false),
    });
  });
}

export function confirmProgressReset(blockTitle: string): Promise<boolean> {
  return confirm({
    title: 'Скинути прогрес блоку?',
    message: `Блок «${blockTitle}» уже в розкладі повторень. Новий елемент поверне його на початок — блок треба буде вивчити знову. Новий матеріал зазвичай краще додавати в новий блок.`,
    confirmLabel: 'Додати й скинути',
  });
}
