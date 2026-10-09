import { Text } from '@mantine/core';
import { modals } from '@mantine/modals';
import type { ReactNode } from 'react';
import type { Messages } from '../../i18n/messages';

interface ConfirmOptions {
  title: string;
  message: ReactNode;
  confirmLabel: string;
  cancelLabel: string;
  danger?: boolean;
}

export function confirm({
  title,
  message,
  confirmLabel,
  cancelLabel,
  danger,
}: ConfirmOptions): Promise<boolean> {
  return new Promise((resolve) => {
    modals.openConfirmModal({
      title,
      centered: true,
      children: <Text size="sm">{message}</Text>,
      labels: { confirm: confirmLabel, cancel: cancelLabel },
      confirmProps: danger ? { color: 'red' } : undefined,
      onConfirm: () => resolve(true),
      onCancel: () => resolve(false),
      onClose: () => resolve(false),
    });
  });
}

export function confirmProgressReset(t: Messages, blockTitle: string): Promise<boolean> {
  return confirm({
    title: t.dialogs.progressReset.title,
    message: t.dialogs.progressReset.message(blockTitle),
    confirmLabel: t.dialogs.progressReset.confirm,
    cancelLabel: t.common.actions.cancel,
  });
}
