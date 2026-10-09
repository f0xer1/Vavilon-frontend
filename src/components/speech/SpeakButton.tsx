import { ActionIcon } from '@mantine/core';
import { IconVolume } from '@tabler/icons-react';
import { speak, useCanSpeak } from '../../lib/tts';

export function SpeakButton({ text, lang }: { text: string; lang: string }) {
  const canSpeak = useCanSpeak(lang);
  if (!canSpeak) return null;
  return (
    <ActionIcon
      variant="light"
      size="lg"
      radius="xl"
      aria-label="Read aloud"
      onClick={(event) => {
        event.stopPropagation();
        speak(text, lang);
      }}
    >
      <IconVolume size={20} />
    </ActionIcon>
  );
}
