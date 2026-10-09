import { ActionIcon } from '@mantine/core';
import { IconVolume } from '@tabler/icons-react';
import { useMessages } from '../../i18n/context';
import { speak, useCanSpeak } from '../../lib/tts';

export function SpeakButton({ text, lang }: { text: string; lang: string }) {
  const t = useMessages();
  const canSpeak = useCanSpeak(lang);
  if (!canSpeak) return null;
  return (
    <ActionIcon
      variant="light"
      size="lg"
      radius="xl"
      aria-label={t.common.actions.readAloud}
      onClick={(event) => {
        event.stopPropagation();
        speak(text, lang);
      }}
    >
      <IconVolume size={20} />
    </ActionIcon>
  );
}
